export function logPhoneCall(params: {
  leadId?: string;
  leadName?: string;
  phoneNumber: string;
  track: 'institute' | 'academic';
}) {
  try {
    fetch('/api/call-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking: never prevent mobile dialer from opening
  }
}
