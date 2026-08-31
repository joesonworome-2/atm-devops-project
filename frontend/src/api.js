const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }

  return data
}

export function login(username, pin) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, pin }),
  })
}

export function getBalance(accountNumber) {
  return request(`/api/account/balance/${accountNumber}`)
}

export function deposit(accountNumber, amount) {
  return request('/api/transaction/deposit', {
    method: 'POST',
    body: JSON.stringify({ accountNumber, amount }),
  })
}

export function withdraw(accountNumber, amount) {
  return request('/api/transaction/withdraw', {
    method: 'POST',
    body: JSON.stringify({ accountNumber, amount }),
  })
}

export function getHistory(accountNumber) {
  return request(`/api/transaction/history/${accountNumber}`)
}
