import { useId, useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { casting, grades, initiativeBonus, limits, quotas, type Etmos } from "@/lib/systems/etmos";
import { complexity } from "@/lib/systems/etmosDesk";
import { EssencePrint, RedCap } from "./Cordel";

function Teacher() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="35" cy="36" r="33" fill="#ffc94c" />
      <path
        fill="#1a132b"
        d="M12 45Q0 37 9 27 3 15 18 14 20 3 31 8 42-4 49 10 65 6 62 22 76 29 62 39L59 51 17 53Z"
      />
      <path fill="#cb7042" d="M19 32Q36 31 43 17L55 31 50 49 37 58 23 49Z" />
      <path fill="#10141f" d="M2 72Q4 54 26 51l10 9 10-9q19 3 24 21Z" />
      <path fill="#61dfb0" d="m10 72 4-13 12-7 11 14 10-14 12 8 3 12Z" />
      <path fill="#ffedd1" d="m26 51 11 8 10-8-5 13-5-3-6 3Zm3-6 15-1-7 5Z" />
      <g stroke="#10141f" strokeWidth="3" fill="#fff0d2">
        <path d="M25 35h20" />
        <circle cx="27" cy="35" r="7" />
        <circle cx="46" cy="34" r="7" />
      </g>
      <path fill="#10141f" d="m27 32 3 3-3 3-2-4Zm18-1 3 3-3 3-2-4Z" />
      <path fill="#ff5037" d="m18 12 9 5-7 1-3 8-2-7-8-1 7-4 1-7Z" />
    </svg>
  );
}

function lessons(d: Etmos, proezas: boolean) {
  const q = quotas(d);
  const max = limits(d, proezas);
  return [
    {
      title: "Quem vai atravessar o véu?",
      note: "Você joga como um Orador, alguém que aprende a falar a língua da magia em Brasilis.",
      example:
        "Em Nome, escreva como a turma chama sua personagem, por exemplo, Rosa da Mata. Em Jogador, coloque o seu nome.",
      page: "11 e 50",
    },
    {
      title: "De que lado você cresceu?",
      note: "Mundano é o mundo humano. No Fantástico, seres do folclore fazem parte do cotidiano. Os dois caminhos levam à magia.",
      example:
        "Rosa pode ter conhecido o Saci numa história da avó ou ter estudado com ele. A escolha muda os traços de origem disponíveis. Trocar de mundo limpa os traços e suas escolhas extras.",
      page: "72–75",
    },
    {
      title: "O rosto no cartaz",
      note: "Confira o nome e o mundo de origem. Se quiser, escolha um retrato.",
      example: "Você pode trocar o retrato mais tarde na aba Orador da edição.",
      page: "50–52",
    },
    {
      title: "Uma frase para lembrar de você",
      note: "O conceito dá uma pista de quem você é e do que quer. Nos valores e no comportamento, escreva os dois polos e marque onde você está. Toque de novo para desmarcar.",
      example:
        d.world === "Fantástico"
          ? "“Mensageira da mata que perdeu o caminho de casa.” Já temos uma profissão e um motivo para pedir ajuda à turma."
          : "“Grafiteira que ouve segredos nos muros do bairro.” Que segredo fez você procurar Brasilis?",
      page: "50–53",
    },
    {
      title: "O que veio de casa?",
      note: "Os traços contam o que você traz da sua história. O Totem é um objeto que representa sua ligação com a magia.",
      example:
        "Atleta aumenta em 1 o limite de Ferimentos. Viajado pede uma escolha extra. Para o Totem, imagine algo que você guardaria mesmo sem magia, como a fita do boi da sua primeira festa.",
      page: "52–53 e 72–75",
      count: `${d.origins.length}/${q.origins} traços`,
    },
    {
      title: "Quando rolar os dados?",
      note: "Sem uma habilidade adequada, o Mestre pode pedir um atributo. Toque na gravura de um atributo para ver um exemplo.",
      example:
        "Se você tem Enganar +2, role 2d6 + 2, sem somar atributo. Outras habilidades dão efeitos próprios. Práticas vêm da experiência e Teóricas, do estudo.",
      page: "75–79 e 127–131",
      count: `${q.practice} Práticas · ${q.theory} Teóricas`,
    },
    {
      title: "Como se fala magia?",
      note: "A função diz o que fazer, o objeto indica o alvo e a característica dá o detalhe. As cartas formam seu vocabulário.",
      example:
        "Ev (Invocar) + Eli (Elemento) + Ig (Fogo) forma Eveli Ig. Acender uma vela e iluminar o pátio inteiro são intenções diferentes. O Mestre avalia o efeito para definir a complexidade.",
      page: "56, 100–101 e 118–120",
    },
    {
      title: "Sua primeira cena",
      note: "Revise o cartaz, anote o que vai na mochila e conte o que trouxe você a Brasilis. Estas notas são públicas.",
      example: `Se o Mestre pedir iniciativa, seu teste é 2d6 + ${initiativeBonus(d)}. Sua ficha começa com limite de ${max.wounds} Ferimentos e ${max.stress} de Estresse. Para mudar algo, use Editar escolhas.`,
      page: "120, 127, 139 e 146",
    },
  ];
}

export function Notebook({
  data,
  proezas,
  step,
  novice,
  toggle,
}: {
  data: Etmos;
  proezas: boolean;
  step: number;
  novice: boolean;
  toggle(): void;
}) {
  const [more, expand] = useState(false);
  const id = useId();
  const lesson = lessons(data, proezas)[step];
  return (
    <>
      <div className="bv-study-modes" role="group" aria-label="Dicas de criação">
        <button
          type="button"
          aria-pressed={novice}
          onClick={() => {
            expand(false);
            if (!novice) toggle();
          }}
        >
          Calouro
        </button>
        <button
          type="button"
          aria-pressed={!novice}
          onClick={() => {
            expand(false);
            if (novice) toggle();
          }}
        >
          Veterano
        </button>
      </div>
      <button
        className="bv-notebook"
        type="button"
        aria-expanded={more}
        aria-controls={id}
        aria-label="Caderno do Calouro"
        onClick={() => expand(!more)}
      >
        <BookOpen size={19} aria-hidden="true" />
        <span>Caderno do Calouro</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <aside className="bv-lesson" id={id} hidden={!novice && !more} aria-label="Dica da etapa">
        <div aria-hidden="true">
          {step === 0 || step === 6 || step === 7 ? (
            <Teacher />
          ) : step === 2 ? (
            <RedCap />
          ) : (
            <EssencePrint attribute={step === 4 ? "Corpo" : "Mente"} />
          )}
        </div>
        <div>
          <strong>{lesson.title}</strong>
          <p>{lesson.note}</p>
          {more && (
            <div className="bv-example">
              <p>{lesson.example}</p>
              <small>
                Livro-base · págs. {lesson.page} {lesson.count && " · " + lesson.count}
              </small>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export function AttributeHint({
  attribute,
  data,
  proezas,
}: {
  attribute: "Corpo" | "Mente" | "Alma";
  data: Etmos;
  proezas: boolean;
}) {
  const max = limits(data, proezas);
  const [effect, example] = {
    Corpo: [`Até ${max.wounds} Ferimentos. Iniciativa de 2d6 + ${initiativeBonus(data)}.`, "Escalar um muro"],
    Mente: [`Complexidade máxima habitual · ${complexity(data.Mente)}.`, "Decifrar uma pista"],
    Alma: [`Até ${max.stress} de Estresse. É o atributo da conjuração.`, "Conjurar uma magia"],
  }[attribute];
  return (
    <details className="bv-explain">
      <summary>Para que serve?</summary>
      <p>{effect}</p>
      <p>
        {example} · <b>2d6 + {data[attribute]}</b>
      </p>
    </details>
  );
}

export function SpellLesson({ data, proezas, novice }: { data: Etmos; proezas: boolean; novice: boolean }) {
  const [level, setLevel] = useState(1);
  const [action, object, trait] = [data.actions, data.objects, data.traits].map((list) =>
    list.at(-1)?.split(" ").slice(1).join(" "),
  );
  const rule = casting(data, level, proezas);
  const ready = action && object;
  const meaning = object === "Elemento" && trait ? trait : object;
  return (
    <details className="bv-explain bv-spell-lesson" key={String(novice)} open={novice}>
      <summary>Como ler a frase?</summary>
      <p aria-live="polite">
        {ready ? (
          <>
            <b>
              {action} {meaning?.toLocaleLowerCase("pt-BR")}
            </b>
            {trait && object !== "Elemento" && (
              <>
                {" "}
                com a característica <b>{trait}</b>
              </>
            )}
            .{" "}
            {action === "Invocar" && object === "Elemento" && trait === "Fogo"
              ? "Uma chama para acender a vela ou uma fogueira para aquecer a turma?"
              : "Que efeito você quer produzir na cena?"}
          </>
        ) : !action ? (
          "Escolha uma função para dizer o que quer fazer."
        ) : (
          "Agora escolha um objeto para indicar o alvo."
        )}
      </p>
      {ready && (
        <>
          <label>
            Simular complexidade
            <select value={level} onChange={(e) => setLevel(Number(e.target.value))}>
              {grades.map((grade, i) => (
                <option key={grade} value={i}>
                  {grade}
                </option>
              ))}
            </select>
          </label>
          <p role="status">
            {rule.allowed
              ? `Custo previsto · ${rule.cost} de Estresse${rule.exceed ? " com Exceder os limites" : ""}`
              : `Acima do seu limite habitual de ${complexity(data.Mente)}.`}
          </p>
          <p>
            Conjuração básica · 2d6 + Alma ({data.Alma}). O Mestre define a complexidade. Esta simulação não
            gasta Estresse.
          </p>
        </>
      )}
    </details>
  );
}
