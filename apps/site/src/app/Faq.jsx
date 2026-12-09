/** secondary questions, each under a small « + » that unfolds (native <details>: it opens without JavaScript).
    questions: [{ id, q, r }], r a sentence or JSX paragraphs; a link to the id, or to an id inside r, opens the
    question (js/faq.js). colonnes: two independent columns on a computer, so that opening a question never moves
    one into the other column. Styles: .faq */
const Question = ({ id, q, r }) => (
  <details id={id}>
    <summary><h3>{q}</h3></summary>
    <div className="faq-r">{typeof r === 'string' ? <p>{r}</p> : r}</div>
  </details>
);

export const Faq = ({ questions, colonnes }) => {
  if (!colonnes) return <div className="faq">{questions.map((x, i) => <Question key={i} {...x} />)}</div>;
  const moitie = Math.ceil(questions.length / 2);
  return (
    <div className="faq faq-colonnes">
      {[questions.slice(0, moitie), questions.slice(moitie)].map((col, c) => (
        <div className="faq-col" key={c}>{col.map((x, i) => <Question key={i} {...x} />)}</div>
      ))}
    </div>
  );
};
