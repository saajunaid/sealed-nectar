import { character } from '../../content/misc'
import { DraftBadge, ModeBlock, Paras, Quote, SaveButton, SectionHeader, SourceList } from '../../components/ui'

export function Character() {
  return (
    <div>
      <SectionHeader kicker="Museum wing" title="His character (Shama'il)" lede="How the companions described him ﷺ — in words only, from narrations with sources. We never draw or picture him." />
      <div className="grid gap-5 md:grid-cols-2">
        {character.map((c) => (
          <article key={c.id} className="card p-5 flex flex-col gap-3" id={c.id}>
            <div className="flex items-start gap-2">
              <div className="flex-1"><span className="label">{c.kicker}</span><h2 className="h-card mt-1">{c.title}</h2></div>
              <SaveButton kind="character" id={c.id} label={c.title} />
            </div>
            <ModeBlock kids={<Paras paras={c.kids} />} deep={<Paras paras={c.deep} />} />
            {c.quotes?.map((q, i) => <Quote key={i} text={q.text} source={q.source} />)}
            <DraftBadge status={c.reviewStatus} />
            <SourceList refs={c.sourceRefs} />
          </article>
        ))}
      </div>
    </div>
  )
}
