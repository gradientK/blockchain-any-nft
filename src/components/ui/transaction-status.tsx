import { useEffect, useRef, useState, type ReactNode } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useWaitForTransactionReceipt, useWriteContract } from "wagmi"
import "../../styles/_transaction-status.scss"

// Sends a transaction and follows it until it is confirmed or fails
export function useTransaction(onConfirmed?: () => void) {
  const { mutate, data: hash, isPending, error: sendError } = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash })
  const queryClient = useQueryClient()
  const [stoppedWaiting, setStoppedWaiting] = useState(false)
  const confirmedCallback = useRef(onConfirmed)
  confirmedCallback.current = onConfirmed

  useEffect(() => {
    if (!receipt.isSuccess) return
    // Reload contract data so pages show the result
    queryClient.invalidateQueries()
    confirmedCallback.current?.()
  }, [receipt.isSuccess, hash, queryClient])

  // Same as mutate, but forgets an earlier "Stop waiting"
  const send: typeof mutate = (...args) => {
    setStoppedWaiting(false)
    mutate(...args)
  }

  const isWaitingForWallet = isPending && !stoppedWaiting
  const isConfirming = !!hash && receipt.isLoading
  const error = sendError ?? receipt.error

  let message: ReactNode = ""
  let type = "pending"
  if (isWaitingForWallet) {
    // Websites cannot tell if a wallet is locked, so mention unlocking every time
    message = (
      <>
        <p>Open your wallet to confirm the transaction. If it is locked, unlock it first.</p>
        <p>If nothing opened, click the wallet icon in your browser's toolbar.</p>
        <button type="button" onClick={() => setStoppedWaiting(true)}>Stop waiting</button>
      </>
    )
  } else if (isPending) {
    // Only the wallet can cancel the request. If it is approved later, the status continues from there
    type = "failed"
    message = "Stopped waiting, but your wallet may still have the transaction. Reject it there before trying again, or it could go through twice."
  } else if (sendError && /timed? ?out/i.test(sendError.message)) {
    // The wallet connection gives up after a minute, but the wallet may still show the transaction
    type = "failed"
    message = "Your wallet did not answer in time. Open it and reject any waiting transaction before trying again. If you already approved it, check your wallet's activity first."
  } else if (error) {
    type = "failed"
    // The first line can be vague, so prefer the wallet's own reason when there is one
    const reason = error.message.match(/Details: (.+)/)?.[1] ?? error.message.split("\n")[0]
    message = /user (rejected|denied|cancell?ed)/i.test(error.message)
      ? "You rejected the transaction. Nothing was changed."
      : "Transaction failed: " + reason
  } else if (isConfirming) {
    message = "Waiting for the network to confirm..."
  } else if (receipt.isSuccess) {
    type = "confirmed"
    message = "Transaction confirmed."
  }

  return { send, isBusy: isWaitingForWallet || isConfirming, status: { type, message } }
}

export default function TransactionStatus({ type, message }: { type: string, message: ReactNode }) {
  if (message === "") return null
  return (
    <div className={`transaction-status ${type}`} role="status">
      {message}
    </div>
  )
}
