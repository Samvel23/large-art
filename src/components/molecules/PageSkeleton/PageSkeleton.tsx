import styles from "./PageSkeleton.module.scss";

interface IPageSkeletonProps {
  /** Screen-reader text announced while content loads. */
  label: string;
}

const cardCount = 3;

/** Loading placeholder that mirrors the hero + card grid layout. */
export const PageSkeleton = ({ label }: IPageSkeletonProps) => (
  <div className={styles.skeleton} role="status" aria-busy="true">
    <span className={styles.srOnly}>{label}</span>
    <div className={styles.hero} aria-hidden="true">
      <span className={`${styles.bar} ${styles.title}`} />
      <span className={`${styles.bar} ${styles.titleShort}`} />
      <span className={`${styles.bar} ${styles.line}`} />
    </div>
    <div className={styles.grid} aria-hidden="true">
      {Array.from({ length: cardCount }, (_, index) => (
        <div className={styles.card} key={index}>
          <span className={`${styles.bar} ${styles.image}`} />
          <span className={`${styles.bar} ${styles.cardTitle}`} />
          <span className={`${styles.bar} ${styles.line}`} />
        </div>
      ))}
    </div>
  </div>
);
