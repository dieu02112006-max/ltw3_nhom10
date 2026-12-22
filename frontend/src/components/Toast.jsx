export default function Toast({ message }) {
  if (!message) return null;

  return <div className="lifeat-toast">{message}</div>;
}
