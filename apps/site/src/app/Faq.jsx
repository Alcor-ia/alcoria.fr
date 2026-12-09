/** secondary questions, each under a small « + » that unfolds (native <details>: it opens without JavaScript).
    questions: [{ q, r }], r a sentence or JSX paragraphs. colonnes: two columns on a computer, for a list that
    stands alone on the full width. Styles: .faq */
export const Faq = ({ questions, colonnes }) => (
  <div className={`faq${colonnes ? ' faq-colonnes' : ''}`}>
    {questions.map(({ q, r }, i) => (
      <details key={i}>
        <summary><h3>{q}</h3></summary>
        <div className="faq-r">{typeof r === 'string' ? <p>{r}</p> : r}</div>
      </details>
    ))}
  </div>
);
