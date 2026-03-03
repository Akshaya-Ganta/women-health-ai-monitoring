const MOCK_RESPONSE = {
  risk_class: 1,
  risk_score: 46,
  metrics: {
    hemoglobin: 11.6,
    estrogen: 145,
    vitamin_index: 72,
    heart_rate: 78,
  },
  trends: {
    hemoglobin: [
      { day: 'Mon', hemoglobin: 11.1 },
      { day: 'Tue', hemoglobin: 11.3 },
      { day: 'Wed', hemoglobin: 11.2 },
      { day: 'Thu', hemoglobin: 11.4 },
      { day: 'Fri', hemoglobin: 11.5 },
      { day: 'Sat', hemoglobin: 11.6 },
      { day: 'Sun', hemoglobin: 11.6 },
    ],
    vitals: [
      { day: 'Mon', value: 76 },
      { day: 'Tue', value: 77 },
      { day: 'Wed', value: 78 },
      { day: 'Thu', value: 79 },
      { day: 'Fri', value: 78 },
      { day: 'Sat', value: 77 },
      { day: 'Sun', value: 78 },
    ],
  },
};

const BACKEND_HTTP_URL = 'http://127.0.0.1:8000';

function getLiveWebSocketUrl() {
  if (typeof window === 'undefined') {
    return 'ws://127.0.0.1:8000/ws/live-risk?simulate_high_risk=false&interval_seconds=6';
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = window.location.hostname || '127.0.0.1';
  return `${protocol}//${host}:8000/ws/live-risk?simulate_high_risk=false&interval_seconds=6`;
}

function normalizePayload(data, source = 'fallback') {
  return {
    source,
    updatedAt: new Date().toISOString(),
    riskClass: data?.risk_class ?? MOCK_RESPONSE.risk_class,
    riskLabel: data?.risk_label,
    riskScore: data?.risk_score ?? MOCK_RESPONSE.risk_score,
    alertLevel: data?.alert_level,
    criticalType: data?.critical_type,
    lowSurgeAttack: Boolean(data?.low_surge_attack),
    sosTriggered: Boolean(data?.sos_triggered),
    event: data?.event,
    metrics: {
      hemoglobin: data?.metrics?.hemoglobin ?? MOCK_RESPONSE.metrics.hemoglobin,
      estrogen: data?.metrics?.estrogen ?? MOCK_RESPONSE.metrics.estrogen,
      vitaminIndex: data?.metrics?.vitamin_index ?? MOCK_RESPONSE.metrics.vitamin_index,
      heartRate: data?.metrics?.heart_rate ?? MOCK_RESPONSE.metrics.heart_rate,
    },
    trends: {
      hemoglobin: data?.trends?.hemoglobin ?? MOCK_RESPONSE.trends.hemoglobin,
      vitals: data?.trends?.vitals ?? MOCK_RESPONSE.trends.vitals,
    },
  };
}

export function createSimulatedHighRiskData(currentData) {
  const base = currentData || normalizePayload(MOCK_RESPONSE, 'fallback');

  const hemoglobinTrend = base.trends?.hemoglobin || [];
  const vitalsTrend = base.trends?.vitals || [];

  const nextHemoglobinTrend = [...hemoglobinTrend.slice(-6), { day: 'Now', hemoglobin: 8.1 }];
  const nextVitalsTrend = [...vitalsTrend.slice(-6), { day: 'Now', value: 122 }];

  return {
    ...base,
    source: 'simulated-midstream',
    updatedAt: new Date().toISOString(),
    riskClass: 2,
    riskLabel: 'High',
    riskScore: 95,
    alertLevel: 3,
    criticalType: 'HIGH',
    lowSurgeAttack: false,
    sosTriggered: true,
    metrics: {
      ...base.metrics,
      hemoglobin: 8.1,
      estrogen: 52,
      vitaminIndex: 24,
      heartRate: 122,
    },
    trends: {
      hemoglobin: nextHemoglobinTrend,
      vitals: nextVitalsTrend,
    },
    event: 'simulated_high_risk',
  };
}

export function createSimulatedLowSurgeData(currentData) {
  const base = currentData || normalizePayload(MOCK_RESPONSE, 'fallback');

  const hemoglobinTrend = base.trends?.hemoglobin || [];
  const vitalsTrend = base.trends?.vitals || [];

  const nextHemoglobinTrend = [...hemoglobinTrend.slice(-6), { day: 'Now', hemoglobin: 8.8 }];
  const nextVitalsTrend = [...vitalsTrend.slice(-6), { day: 'Now', value: 52 }];

  return {
    ...base,
    source: 'simulated-low-surge',
    updatedAt: new Date().toISOString(),
    riskClass: 2,
    riskLabel: 'Critical Low',
    riskScore: 96,
    alertLevel: 3,
    criticalType: 'LOW_SURGE',
    lowSurgeAttack: true,
    sosTriggered: true,
    metrics: {
      ...base.metrics,
      hemoglobin: 8.8,
      estrogen: 62,
      vitaminIndex: 26,
      heartRate: 52,
    },
    trends: {
      hemoglobin: nextHemoglobinTrend,
      vitals: nextVitalsTrend,
    },
    event: 'simulated_low_surge',
  };
}

export function getFallbackDashboardData() {
  return normalizePayload(MOCK_RESPONSE, 'fallback');
}

export async function fetchDashboardData(patientId = 'default_user') {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(`${BACKEND_HTTP_URL}/predict`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: patientId,
        patient_id: patientId,
        age: 29,
        bmi: 23.7,
        hemoglobin: 11.6,
        estrogen: 145,
        heart_rate: 78,
        vitamin_index: 72,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch prediction from backend');
    }

    const data = await response.json();
    return normalizePayload(data, 'live');
  } catch (error) {
    return getFallbackDashboardData();
  } finally {
    clearTimeout(timeoutId);
  }
}

export function subscribeToLiveDashboardUpdates({ onData, onStatus }) {
  let isClosed = false;
  let socket = null;
  let reconnectTimer = null;

  const connect = () => {
    if (isClosed || typeof window === 'undefined') {
      return;
    }

    onStatus?.('connecting');
    socket = new WebSocket(getLiveWebSocketUrl());

    socket.onopen = () => {
      onStatus?.('connected');
    };

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        onData?.(normalizePayload(parsed, 'live-ws'));
      } catch (error) {
        onStatus?.('error');
      }
    };

    socket.onerror = () => {
      onStatus?.('error');
    };

    socket.onclose = () => {
      if (isClosed) {
        return;
      }
      onStatus?.('reconnecting');
      reconnectTimer = setTimeout(connect, 3000);
    };
  };

  connect();

  return () => {
    isClosed = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
    }
    if (socket) {
      socket.close();
    }
  };
}
