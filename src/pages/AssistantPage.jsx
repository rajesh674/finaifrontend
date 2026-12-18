import AssistantChat from "../components/AssistantChat";

export default function AssistantPage(props) {
  return (
    <>
      <section className="page-intro">
        <span className="section-label">GENERATIVE AI</span>
        <h2>FinAI Assistant</h2>
        <p>
          Your personal finance copilot for understanding recorded activity,
          building better money habits, and learning financial concepts.
        </p>
      </section>
      <AssistantChat {...props} />
    </>
  );
}
