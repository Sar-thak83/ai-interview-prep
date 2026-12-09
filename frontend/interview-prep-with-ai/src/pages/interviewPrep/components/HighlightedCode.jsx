import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";

export default function HighlightedCode({ code, language }) {
  return (
    <SyntaxHighlighter
      language={language}
      style={oneLight}
      customStyle={{ fontSize: 12.5, margin: 0, padding: "1rem", background: "transparent" }}
    >
      {code}
    </SyntaxHighlighter>
  );
}
