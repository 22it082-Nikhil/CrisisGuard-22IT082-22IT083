import React, { useEffect, useRef, useState } from 'react';

const AdminSOSAlerts = () => {
	const [events, setEvents] = useState([]);
	const evtSrcRef = useRef(null);
	const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5050/api';

	useEffect(() => {
		const token = localStorage.getItem('token');
		// Use EventSource with token via query param since native EventSource cannot set headers
		const url = `${API_BASE_URL}/sos/stream?token=${encodeURIComponent(token || '')}`;
		const es = new EventSource(url);
		es.onopen = () => { try { console.debug('SOS stream connected'); } catch {} };
		es.onerror = (err) => { try { console.warn('SOS stream error', err); } catch {} };
		es.addEventListener('ping', () => { /* keepalive */ });
		es.addEventListener('sos_created', (e) => {
			try { const data = JSON.parse(e.data); pushEvent({ type: 'created', data }); } catch {}
		});
		es.addEventListener('sos_updated', (e) => {
			try { const data = JSON.parse(e.data); pushEvent({ type: 'updated', data }); } catch {}
		});
		es.onerror = () => {};
		evtSrcRef.current = es;
		return () => { es.close(); };
	}, []);

	const pushEvent = (evt) => {
		const id = `${evt.type}-${evt.data?._id}-${Date.now()}`;
		setEvents((prev) => [...prev, { id, ...evt }]);
		setTimeout(() => setEvents((prev) => prev.filter(e => e.id !== id)), 6000);
	};

	return (
		<div style={{ position: 'fixed', top: 80, right: 16, zIndex: 1055, display: 'flex', flexDirection: 'column', gap: 12 }}>
			{events.map(e => (
				<div key={e.id} style={{
					background: 'linear-gradient(135deg, #ff7675, #e17055)',
					color: 'white',
					padding: '12px 16px',
					minWidth: 320,
					borderRadius: 12,
					boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
					transform: 'translateX(0)',
					animation: 'slideIn 0.4s ease-out'
				}}>
					<div style={{ fontWeight: 700, marginBottom: 4 }}>{e.type === 'created' ? 'New SOS Alert' : 'SOS Updated'}</div>
					<div style={{ fontSize: 14 }}>
						{e.data?.title} • {e.data?.priority} • {e.data?.location?.city}{e.data?.location?.state ? `, ${e.data.location.state}` : ''}
					</div>
					<div style={{ fontSize: 12, opacity: 0.9, marginTop: 4 }}>{e.data?.description?.slice(0, 100)}</div>
				</div>
			))}
			<style>{`@keyframes slideIn { from { transform: translateX(120%); opacity: 0;} to { transform: translateX(0); opacity: 1; } }`}</style>
		</div>
	);
};

export default AdminSOSAlerts; 