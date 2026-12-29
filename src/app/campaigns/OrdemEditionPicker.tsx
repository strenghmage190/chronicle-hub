import { Archive, Flame, Hourglass } from "lucide-react";
import { ordemEditions, type Edition } from "@/lib/systems/ordemEdition";
import "@/styles/ordem-stock.css";
import styles from "./lobby.module.css";

const options = [
  { id: "arquivo", Icon: Archive, hint: "NEX e testes de d20" },
  { id: "vigilia", Icon: Flame, hint: "Nível e soma de dois dados" },
  { id: "legado", Icon: Hourglass, hint: "Troca de d20 por bônus" },
] as const;

export function OrdemEditionPicker({ value, onChange }: { value: Edition; onChange: (id: Edition) => void }) {
  return <fieldset className={styles.edition}>
    <legend>Edição de Ordem Paranormal</legend>
    <div>
      {options.map(({ id, Icon, hint }) => <label key={id} data-ordem-edition={id}>
        <Icon size={20} aria-hidden />
        <span>{ordemEditions[id]}<small>{hint}</small></span>
        <input type="radio" name="ordemEdition" value={id} checked={value === id} onChange={() => onChange(id)} />
      </label>)}
    </div>
    <p>Define o escudo do mestre e as novas fichas. Você pode mudar a edição no escudo.</p>
  </fieldset>;
}
