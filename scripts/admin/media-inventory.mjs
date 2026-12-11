// Manual inventory. Review external uses and backups before removing an asset in Cloudinary.
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
const [projectId] = process.argv.slice(2);
const { NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME:cloud, CLOUDINARY_API_KEY:key, CLOUDINARY_API_SECRET:secret }=process.env;
if(!projectId || !cloud || !key || !secret) throw Error("Configure o projeto e as credenciais locais do Cloudinary.");
initializeApp({projectId,credential:applicationDefault()});
const db=getFirestore();
const refs=new Set();
function collect(value) {
  if(typeof value==="string") {
    for (const m of value.matchAll(/chronicle-hub\/[a-zA-Z0-9_/-]+/g)) refs.add(m[0]);
  } else if(Array.isArray(value)) value.forEach(collect);
  else if(value && Object.getPrototypeOf(value)===Object.prototype) Object.values(value).forEach(collect);
}
async function walk(collection) {
  for(const ref of await collection.listDocuments()) {
    const doc=await ref.get();
    if(doc.exists) collect(doc.data());
    for(const child of await ref.listCollections()) await walk(child);
  }
}
for(const root of await db.listCollections()) await walk(root);
let page;
do {
  const result=await getAuth().listUsers(1000,page);
  for(const user of result.users) collect(user.photoURL);
  page=result.pageToken;
} while(page);
let cursor;
do {
  const url=new URL(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/resources/image/upload`);
  url.searchParams.set("prefix","chronicle-hub/"); url.searchParams.set("max_results","100");
  if(cursor) url.searchParams.set("next_cursor",cursor);
  const res=await fetch(url,{headers:{Authorization:"Basic "+Buffer.from(key+":"+secret).toString("base64")}});
  if(!res.ok)throw Error("Falha ao consultar Cloudinary: "+res.status);
  const data=await res.json();
  for(const r of data.resources) if(!refs.has(r.public_id) && Date.parse(r.created_at)<Date.now()-30*86400000)
    console.log(JSON.stringify({public_id:r.public_id,created_at:r.created_at,bytes:r.bytes}));
  cursor=data.next_cursor;
} while(cursor);
