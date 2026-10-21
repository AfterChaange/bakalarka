import { useState } from 'react';
import axios from 'axios';
import AsyncSelect from 'react-select/async';

export default function RegisterForm() {
    const emptyForm = { name: '', lastName: '', email: '', passwd: '', universityId: '' };
    const [form, setForm] = useState(emptyForm);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const loadOptions = (inputValue, callback) => {
        if (!inputValue || inputValue.length < 2) {
            callback([]);
            return;
        }
        axios.get(`http://localhost:8080/api/universities/search?query=${encodeURIComponent(inputValue)}`)
            .then((res) => callback(res.data.map((uni) => ({ value: uni.id, label: `${uni.name} (${uni.city})` }))))
            .catch(() => callback([]));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setError('');
        axios.post('http://localhost:8080/api/users/register', form)
            .then(() => {
                setMessage('Registration was successful. We look forward to seeing you in Ostrava!');
                setForm(emptyForm);
            })
            .catch(() => setError('Failed to submit registration. Please check your details and try again.'));
    };

    const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

    return <div className="register-card">
        <div className="card-heading"><p className="eyebrow">Participant Form</p><h2>VJIMC 2026 Registration</h2></div>
        {message && <p className="form-message success">{message}</p>}
        {error && <p className="form-message error">{error}</p>}
        <form onSubmit={handleSubmit}>
            <div className="form-row"><label>First Name<input type="text" placeholder="John" value={form.name} onChange={(e) => update('name', e.target.value)} required /></label><label>Last Name<input type="text" placeholder="Doe" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required /></label></div>
            <label>Email<input type="email" placeholder="john.doe@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} required /></label>
            <label>Password<input type="password" placeholder="Choose a secure password" value={form.passwd} onChange={(e) => update('passwd', e.target.value)} required /></label>
            <label>University<AsyncSelect className="university-select" loadOptions={loadOptions} placeholder="Start typing university name..." onChange={(selected) => update('universityId', selected ? selected.value : '')} loadingMessage={() => 'Searching...'} noOptionsMessage={() => 'No university found'} /></label>
            <button className="button button-primary full-width" type="submit">Complete Registration <span>↗</span></button>
        </form>
    </div>;
}