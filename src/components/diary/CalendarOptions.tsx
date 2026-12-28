import { safeUuid } from "@/lib/utils";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { calendarMoons } from "@/lib/diary/worldCalendar";
import type { CalendarBanner, WorldCalendarConfig } from "@/lib/v5/types";

export function Banner({ banner }: { banner: CalendarBanner }) {
  return (
    <span
      className="chrono-banner"
      data-shape={banner.shape}
      data-pattern={banner.pattern}
      style={{ backgroundColor: banner.color }}
      title={banner.name}
    >
      {banner.pattern === "image" && banner.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={banner.image} alt="" loading="lazy" referrerPolicy="no-referrer" />
      )}
      <span>{banner.name}</span>
    </span>
  );
}

export function CalendarOptions({
  draft,
  setDraft,
}: {
  draft: WorldCalendarConfig;
  setDraft: (value: WorldCalendarConfig) => void;
}) {
  const change = (patch: Partial<WorldCalendarConfig>) => setDraft({ ...draft, ...patch });
  const moons = calendarMoons(draft);
  const banners = draft.banners ?? [];
  function editBanner(index: number, patch: Partial<CalendarBanner>) {
    change({ banners: banners.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  }
  return (
    <div className="chrono-options">
      <details name="chrono-options">
        <summary>Clima, hora e estações</summary>
        <label>
          Hora atual
          <input
            type="number"
            className="input-dark"
            min={0}
            max={(draft.hoursPerDay ?? 24) - 1}
            value={draft.currentHour ?? 0}
            onChange={(e) => change({ currentHour: Number(e.target.value) })}
          />
        </label>
        <label>
          Clima
          <select
            className="input-dark"
            value={draft.climate ?? "temperate"}
            onChange={(e) => change({ climate: e.target.value as WorldCalendarConfig["climate"] })}
          >
            <option value="temperate">Temperado</option>
            <option value="polar">Polar</option>
            <option value="tropical">Tropical</option>
            <option value="desert">Desértico</option>
          </select>
        </label>
        {["Primavera", "Verão", "Outono", "Inverno"].map((name, i) => (
          <label key={name}>
            {name}
            <input
              className="input-dark"
              placeholder={name}
              maxLength={30}
              value={draft.seasonNames?.[i] ?? ""}
              onChange={(e) =>
                change({
                  seasonNames: Array.from({ length: 4 }, (_, j) =>
                    i === j ? e.target.value : (draft.seasonNames?.[j] ?? ""),
                  ),
                })
              }
            />
          </label>
        ))}
      </details>
      <details name="chrono-options">
        <summary>Régua e numeração dos anos</summary>
        <label>
          Precisão
          <select
            className="input-dark"
            value={draft.precision ?? "day"}
            onChange={(e) => change({ precision: e.target.value as WorldCalendarConfig["precision"] })}
          >
            <option value="day">Dia</option>
            <option value="month">Mês</option>
            <option value="year">Ano</option>
          </select>
        </label>
        {(["startYear", "endYear"] as const).map((key) => (
          <label key={key}>
            {key === "startYear" ? "Ano inicial" : "Ano final"}
            <input
              className="input-dark"
              type="number"
              min={key === "endYear" ? (draft.startYear ?? -100000) : -100000}
              max={100000}
              placeholder="Automático"
              value={draft[key] ?? ""}
              onChange={(e) => change({ [key]: e.target.value === "" ? null : Number(e.target.value) })}
            />
          </label>
        ))}
        {(["beforeZero", "afterZero"] as const).map((key) => (
          <label key={key}>
            {key === "beforeZero" ? "Antes do zero" : "A partir do zero"}
            <input
              className="input-dark"
              maxLength={30}
              value={draft[key] ?? ""}
              placeholder={key === "beforeZero" ? "a.C." : "d.C."}
              onChange={(e) => change({ [key]: e.target.value })}
            />
          </label>
        ))}
      </details>
      <details name="chrono-options">
        <summary>Eras · {draft.eras.length}</summary>
        {draft.eras.map((era, index) => (
          <div className="chrono-row" key={era.id}>
            <input
              aria-label="Nome da era"
              className="input-dark"
              required
              maxLength={60}
              value={era.name}
              onChange={(e) =>
                change({ eras: draft.eras.map((v, i) => (i === index ? { ...v, name: e.target.value } : v)) })
              }
            />
            <input
              aria-label="Primeiro ano da era"
              className="input-dark"
              type="number"
              min={-100000}
              max={100000}
              value={era.startYear}
              onChange={(e) =>
                change({
                  eras: draft.eras.map((v, i) =>
                    i === index ? { ...v, startYear: Number(e.target.value) } : v,
                  ),
                })
              }
            />
            <button
              type="button"
              aria-label={"Remover " + era.name}
              onClick={() => change({ eras: draft.eras.filter((v) => v !== era) })}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={draft.eras.length >= 20}
          onClick={() =>
            change({
              eras: [...draft.eras, { id: safeUuid(), name: "Nova era", startYear: draft.currentYear }],
            })
          }
        >
          + Adicionar era
        </button>
      </details>
      <details name="chrono-options">
        <summary>Dias, semanas e anos bissextos</summary>
        <label>
          Horas por dia
          <input
            className="input-dark"
            type="number"
            min={1}
            max={100}
            value={draft.hoursPerDay ?? 24}
            onChange={(e) => change({ hoursPerDay: Number(e.target.value) })}
          />
        </label>
        <label>
          Reiniciar a semana a cada mês
          <input
            type="checkbox"
            checked={draft.resetWeek ?? false}
            onChange={(e) => change({ resetWeek: e.target.checked })}
          />
        </label>
        {draft.weekDays.map((day, i) => (
          <div className="chrono-row" key={i}>
            <input
              className="input-dark"
              required
              maxLength={16}
              aria-label={"Dia da semana " + (i + 1)}
              value={day}
              onChange={(e) =>
                change({ weekDays: draft.weekDays.map((v, j) => (i === j ? e.target.value : v)) })
              }
            />
            <button
              type="button"
              disabled={draft.weekDays.length === 1}
              aria-label={"Remover " + day}
              onClick={() => change({ weekDays: draft.weekDays.filter((_, j) => i !== j) })}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={draft.weekDays.length >= 14}
          onClick={() => change({ weekDays: [...draft.weekDays, "Dia " + (draft.weekDays.length + 1)] })}
        >
          + Adicionar dia
        </button>
        <label>
          Dia extra a cada quantos anos? (0 desliga)
          <input
            className="input-dark"
            type="number"
            min={0}
            max={1000}
            value={draft.leapEvery ?? 0}
            onChange={(e) => change({ leapEvery: Number(e.target.value) })}
          />
        </label>
        {!!draft.leapEvery && (
          <label>
            Mês do dia extra
            <select
              className="input-dark"
              value={draft.leapMonth ?? 0}
              onChange={(e) => change({ leapMonth: Number(e.target.value) })}
            >
              {draft.months.map((m, i) => (
                <option key={i} value={i}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </details>
      <details name="chrono-options">
        <summary>Estações e eclipses</summary>
        <label>
          Estação no início do ano
          <select
            className="input-dark"
            value={draft.firstSeason ?? "off"}
            onChange={(e) => change({ firstSeason: e.target.value as WorldCalendarConfig["firstSeason"] })}
          >
            <option value="off">Desativada</option>
            <option value="spring">Primavera</option>
            <option value="summer">Verão</option>
            <option value="autumn">Outono</option>
            <option value="winter">Inverno</option>
          </select>
        </label>
        <p className="text-xs text-[var(--text-secondary)]">
          O ano é dividido em quatro estações de duração semelhante.
        </p>
        <label>
          Eclipses a cada quantos ciclos?
          <input
            className="input-dark"
            type="number"
            min={0}
            max={1000}
            value={draft.eclipseEvery ?? 0}
            onChange={(e) => change({ eclipseEvery: Number(e.target.value) })}
          />
        </label>
        <p className="text-xs text-[var(--text-secondary)]">
          Zero desativa os eclipses. A primeira lua precisa de um ciclo de pelo menos dois dias. O eclipse
          solar ocorre na lua nova e o lunar na cheia do mesmo ciclo fictício.
        </p>
      </details>
      <details name="chrono-options">
        <summary>Luas · {moons.length}</summary>
        {moons.map((moon, index) => {
          const edit = (patch: Partial<typeof moon>) =>
            change({ moons: moons.map((v, i) => (i === index ? { ...v, ...patch } : v)) });
          return (
            <fieldset key={index}>
              <label>
                Nome
                <input
                  className="input-dark"
                  required
                  maxLength={60}
                  value={moon.name}
                  onChange={(e) => edit({ name: e.target.value })}
                />
              </label>
              <label>
                Ciclo em dias
                <input
                  className="input-dark"
                  type="number"
                  min={1}
                  max={365}
                  step="any"
                  value={moon.cycle}
                  onChange={(e) => edit({ cycle: Number(e.target.value) })}
                />
              </label>
              <label>
                Deslocamento em dias
                <input
                  className="input-dark"
                  type="number"
                  min={-365}
                  max={365}
                  value={moon.shift}
                  onChange={(e) => edit({ shift: Number(e.target.value) })}
                />
              </label>
              <label>
                Mostrar só na lua cheia
                <input
                  type="checkbox"
                  checked={moon.fullOnly}
                  onChange={(e) => edit({ fullOnly: e.target.checked })}
                />
              </label>
              <button type="button" onClick={() => change({ moons: moons.filter((v) => v !== moon) })}>
                Remover lua
              </button>
            </fieldset>
          );
        })}
        <button
          type="button"
          disabled={moons.length >= 8}
          onClick={() =>
            change({
              moons: [...moons, { name: "Lua", cycle: 29.5, shift: 0, fullOnly: false }],
            })
          }
        >
          + Adicionar lua
        </button>
      </details>
      <details name="chrono-options">
        <summary>Bandeiras · {banners.length}</summary>
        {banners.map((banner, i) => (
          <fieldset key={banner.id}>
            <Banner banner={banner} />
            <label>
              Nome
              <input
                required
                maxLength={60}
                className="input-dark"
                value={banner.name}
                onChange={(e) => editBanner(i, { name: e.target.value })}
              />
            </label>
            <label>
              Cor
              <input
                type="color"
                value={banner.color}
                onChange={(e) => editBanner(i, { color: e.target.value })}
              />
            </label>
            <label>
              Formato
              <select
                className="input-dark"
                value={banner.shape}
                onChange={(e) => editBanner(i, { shape: e.target.value as CalendarBanner["shape"] })}
              >
                <option value="plain">Reto</option>
                <option value="pennant">Flâmula</option>
                <option value="scallop">Ondulado</option>
                <option value="ribbon">Fita</option>
              </select>
            </label>
            <label>
              Estampa
              <select
                className="input-dark"
                value={banner.pattern}
                onChange={(e) => editBanner(i, { pattern: e.target.value as CalendarBanner["pattern"] })}
              >
                <option value="plain">Lisa</option>
                <option value="stripes">Listras</option>
                <option value="dots">Pontos</option>
                <option value="cross">Cruzada</option>
                <option value="grid">Grade</option>
                <option value="checker">Xadrez</option>
                <option value="image">Imagem</option>
              </select>
            </label>
            {banner.pattern === "image" && (
              <ImageUpload
                label="Arte da bandeira"
                value={banner.image || null}
                onChange={(image) => editBanner(i, { image: image ?? "" })}
              />
            )}
            <button type="button" onClick={() => change({ banners: banners.filter((v) => v !== banner) })}>
              Remover bandeira
            </button>
          </fieldset>
        ))}
        <button
          type="button"
          disabled={banners.length >= 20}
          onClick={() =>
            change({
              banners: [
                ...banners,
                {
                  id: safeUuid(),
                  name: "Bandeira",
                  color: "#984238",
                  shape: "ribbon",
                  pattern: "plain",
                  image: "",
                },
              ],
            })
          }
        >
          + Adicionar bandeira
        </button>
      </details>
    </div>
  );
}
