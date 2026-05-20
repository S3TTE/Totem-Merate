import { MeteoBlock }      from '../components/blocks/MeteoBlock'
import { MolgoraBlock }    from '../components/blocks/MolgoraBlock'
import { LagoBlock }       from '../components/blocks/LagoBlock'
import { AriaEsternaBlock }from '../components/blocks/AriaEsternaBlock'
import { AriaInternaBlock }from '../components/blocks/AriaInternaBlock'
import { RumoreBlock }     from '../components/blocks/RumoreBlock'
import styles from './DashboardPage.module.css'

export function DashboardPage() {
  return (
    <main className={styles.grid}>
      <MeteoBlock       index={0} />
      <MolgoraBlock     index={1} />
      <LagoBlock        index={2} />
      <AriaEsternaBlock index={3} />
      <AriaInternaBlock index={4} />
      <RumoreBlock      index={5} />
    </main>
  )
}
