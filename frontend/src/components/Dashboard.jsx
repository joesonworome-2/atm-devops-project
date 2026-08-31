import { useCallback, useEffect, useState } from 'react'
import { deposit, getBalance, getHistory, withdraw } from '../api'

export default function Dashboard({ user, onLogout }) {
  const [balance, setBalance] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const [balanceData, historyData] = await Promise.all([
        getBalance(user.accountNumber),
        getHistory(user.accountNumber),
      ])
      setBalance(balanceData.account.balance)
      setTransactions(historyData.transactions)
    } catch (err) {
      setError(err.message)
    }
  }, [user.accountNumber])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function handleTransaction(action) {
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const data = await action(user.accountNumber, Number(amount))
      setMessage(data.message)
      setAmount('')
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <header className="dashboard-header">
        <div>
          <h1>Welcome, {user.username}</h1>
          <p className="muted">Account {user.accountNumber}</p>
        </div>
        <button className="secondary" onClick={onLogout}>
          Log out
        </button>
      </header>

      <div className="balance">
        <span className="muted">Current balance</span>
        <strong>{balance === null ? '—' : `$${balance.toFixed(2)}`}</strong>
      </div>

      <label htmlFor="amount">Amount</label>
      <input
        id="amount"
        type="number"
        min="0"
        step="0.01"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder="0.00"
      />

      <div className="actions">
        <button disabled={loading || !amount} onClick={() => handleTransaction(deposit)}>
          Deposit
        </button>
        <button disabled={loading || !amount} onClick={() => handleTransaction(withdraw)}>
          Withdraw
        </button>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <h2>Recent transactions</h2>
      {transactions.length === 0 ? (
        <p className="muted">No transactions yet.</p>
      ) : (
        <ul className="transactions">
          {transactions.map((transaction) => (
            <li key={transaction._id}>
              <span className={transaction.type}>{transaction.type}</span>
              <span>${Number(transaction.amount).toFixed(2)}</span>
              <span className="muted">
                {new Date(transaction.createdAt).toLocaleString()}
              </span>
              <span>balance ${Number(transaction.balanceAfter).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
