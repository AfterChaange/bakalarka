export default function ErrorMessage({ message }) {
    if (!message) return null;
    return <p className="form-message error" role="alert">{message}</p>;
}
