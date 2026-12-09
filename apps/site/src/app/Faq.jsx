/** secondary questions, each under a small « + » that unfolds (native <details>: it opens without JavaScript).
    questions: [{ id, q, r }], r a sentence or JSX paragraphs; a link to the id, or to an id inside r, opens the
    question (js/faq.js). colonnes: two columns on a computer, for a list that stands alone on the full width.
    Styles: .faq */
export const Faq = ({ questions, colonnes }) => (
  <div className={`faq${colonnes ? ' faq-colonnes' : ''}`}>
    {questions.map(({ id, q, r }, i) => (
      <details key={i} id={id}>
        <summary><h3>{q}</h3></summary>
        <div className="faq-r">{typeof r === 'string' ? <p>{r}</p> : r}</div>
      </details>
    ))}
  </div>
);
