export default function Home() {
  return (
    <main style={{ maxWidth: 640, margin: "120px auto", fontFamily: "system-ui" }}>
      <h1>Let it snow</h1>
      <p>Snow settles on anything marked data-snow.</p>
      <a
        href="#"
        data-snow
        style={{
          display: "inline-block",
          padding: "14px 24px",
          borderRadius: 12,
          background: "#16181d",
          color: "#fff",
          textDecoration: "none",
        }}
      >
        Start a project
      </a>
    </main>
  );
}
