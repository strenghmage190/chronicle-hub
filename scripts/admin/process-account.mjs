// Operator-only command, using Application Default Credentials on the operator's machine.
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
const [projectId, uid, mode = "inspect"] = process.argv.slice(2);
if (!projectId || !uid || uid.includes("/") || !["inspect","apply"].includes(mode)) throw Error("Uso: PROJECT UID inspect|apply");
initializeApp({projectId, credential:applicationDefault()});
const db = getFirestore();
const auth = getAuth();
const request = db.doc("accountDeletionRequests/"+uid);
const status = (await request.get()).get("status");
if (!["pending","processing"].includes(status)) throw Error("Solicitação autenticada pendente obrigatória.");
const campaigns = await db.collection("campaigns").where("memberIds","array-contains",uid).get();
console.log({ mode, campaigns:campaigns.size, owned:campaigns.docs.filter(c=>c.get("storytellerId")===uid).length });
if (mode === "apply") {
  await request.update({status:"processing"});
  await auth.updateUser(uid, {disabled:true}).catch(e=>{ if(e.code!=="auth/user-not-found")throw e; });
  await auth.revokeRefreshTokens(uid).catch(e=>{ if(e.code!=="auth/user-not-found")throw e; });
  for (const campaign of campaigns.docs) {
    const member = campaign.ref.collection("members").doc(uid);
    // Remove personal references before clearing membership, so a retry rediscovers the campaign.
    const sheets = await campaign.ref.collection("characters").where("userId","==",uid).get();
    for (const sheet of sheets.docs) {
      await sheet.ref.update({userId:"deleted-account",playerName:"Ex-membro", personalNotes:"", avatarUrl:null});
      // The private Beyonders sheet may include free-form personal notes.
      await db.recursiveDelete(sheet.ref.collection("beyonders").doc("sheet"));
    }
    for (const name of ["diceLogs","secretDiceLogs"]) {
      const logs = await campaign.ref.collection(name).where("rollerUid","==",uid).get();
      for (const roll of logs.docs) await roll.ref.update({rollerUid:"deleted-account", rollerName:"Ex-membro"});
    }
    await db.recursiveDelete(campaign.ref.collection("whispers").doc(uid));
    await db.recursiveDelete(campaign.ref.collection("rollLimits").doc(uid));
    await db.runTransaction(async tx=>{
      const current = await tx.get(campaign.ref);
      if (!current.exists || !current.get("memberIds").includes(uid)) return;
      const owner = current.get("storytellerId")===uid;
      if (owner && current.get("inviteCode")) tx.delete(db.doc("inviteCodes/"+current.get("inviteCode")));
      tx.update(campaign.ref, {memberIds: FieldValue.arrayRemove(uid), ...(owner && {archived:true, storytellerId:"", inviteCode:""}), updatedAt:FieldValue.serverTimestamp()});
      tx.delete(member);
    });
  }
  await db.recursiveDelete(db.doc("users/"+uid));
  await db.doc("inviteAttempts/"+uid).delete();
  await auth.deleteUser(uid).catch(e=>{if(e.code!=="auth/user-not-found")throw e;});
  await request.delete();
}
