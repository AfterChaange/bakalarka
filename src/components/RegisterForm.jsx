import { useState, useEffect } from 'react';
import { competitionYearsApi } from '../api/competitionYearsApi';
import { universitiesApi } from '../api/universitiesApi';
import { usersApi } from '../api/usersApi';
import AsyncCreatableSelect from 'react-select/async-creatable';

export default function RegisterForm() {
    const emptyForm = { name: '', lastName: '', email: '', passwd: '', universityId: '', role: 'SOUTEZICI' };
    const [form, setForm] = useState(emptyForm);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [activeYear, setActiveYear] = useState(null);

    useEffect(() => {
        competitionYearsApi.list()
            .then((data) => {
                const active = data.find((y) => y.active);
                setActiveYear(active);
            })
            .catch(() => console.error('Failed to load competition years.'));
    }, []);

    const loadOptions = (inputValue, callback) => {
        if (!inputValue || inputValue.length < 2) {
            callback([]);
            return;
        }
        universitiesApi.search(inputValue)
            .then((data) => callback(data.map((uni) => ({
                value: uni.id,
                label: `${uni.name} (${uni.city}${uni.country ? `, ${uni.country}` : ''})`,
                isNew: false
            }))))
            .catch(() => callback([]));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setMessage('');
        setError('');

        if (activeYear && activeYear.participantsDeadline) {
            const today = new Date().toISOString().split('T')[0];
            if (today > activeYear.participantsDeadline) {
                setError(`Registration for this edition has closed (the deadline was ${activeYear.participantsDeadline}).`);
                return;
            }
        }

        try {
            let universityId = form.universityId;

            if (form.universityInput && typeof universityId !== 'number') {
                const university = await universitiesApi.findOrCreate({
                    name: form.universityInput,
                    city: 'International',
                    country: 'International'
                });
                universityId = university.id;
            }

            if (!universityId) {
                setError('Please select or enter a university.');
                return;
            }

            await usersApi.register({
                name: form.name,
                lastName: form.lastName,
                email: form.email,
                passwd: form.passwd,
                universityId,
                role: form.role,
            });

            setMessage('Registration was successful. We look forward to seeing you in Ostrava!');
            setForm(emptyForm);
        } catch (err) {
            const backendError = err.response?.data;
            const errorMsg = typeof backendError === 'string' ? backendError : 'Failed to submit registration. Please check your details and try again.';
            setError(errorMsg);
        }
    };

    const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

    return (
        <div className="register-card">
            <div className="card-heading">
                <p className="eyebrow">Participant Form</p>
                <h2>VJIMC Registration {activeYear ? `(${activeYear.yearNumber}th / ${activeYear.calendarYear})` : ''}</h2>
                {activeYear && activeYear.participantsDeadline && (
                    <p style={{ fontSize: '13px', color: '#71807e', marginTop: '4px' }}>
                        Registration deadline: <strong>{activeYear.participantsDeadline}</strong>
                    </p>
                )}
            </div>
            {message && <p className="form-message success">{message}</p>}
            {error && <p className="form-message error">{error}</p>}
            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>First Name<input type="text" placeholder="John" value={form.name} onChange={(e) => update('name', e.target.value)} required /></label>
                    <label>Last Name<input type="text" placeholder="Doe" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required /></label>
                </div>
                <label>Email<input type="email" placeholder="john.doe@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} required /></label>
                <label>Password<input type="password" placeholder="Choose a secure password" value={form.passwd} onChange={(e) => update('passwd', e.target.value)} required /></label>

                <fieldset className="role-segment-group">
                    <legend className="role-segment-legend">Register as</legend>
                    <div className="role-segment-container">
                        <label className="role-segment-label">
                            <input
                                type="radio" name="role" value="DELEGAT" className="role-segment-input"
                                checked={form.role === 'DELEGAT'} onChange={(e) => update('role', e.target.value)}
                            />
                            <span className="role-segment-text">Delegate</span>
                        </label>
                        <label className="role-segment-label">
                            <input
                                type="radio" name="role" value="SOUTEZICI" className="role-segment-input"
                                checked={form.role === 'SOUTEZICI'} onChange={(e) => update('role', e.target.value)}
                            />
                            <span className="role-segment-text">Student</span>
                        </label>
                    </div>
                </fieldset>

                <label>University
                    <AsyncCreatableSelect
                        className="university-select"
                        loadOptions={loadOptions}
                        placeholder="Start typing university name..."
                        onChange={(selected) => {
                            if (selected && selected.__isNew__) {
                                setForm((current) => ({ ...current, universityInput: selected.label, universityId: 'new' }));
                            } else {
                                update('universityId', selected ? selected.value : '');
                            }
                        }}
                        formatCreateLabel={(inputValue) => `Add new university: "${inputValue}"`}
                        loadingMessage={() => 'Searching...'}
                        noOptionsMessage={() => 'No university found. Keep typing to add one.'}
                    />
                </label>

                <button className="button button-primary full-width" type="submit">Complete Registration <span>↗</span></button>
            </form>
        </div>
    );
}