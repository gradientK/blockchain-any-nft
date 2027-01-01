import { useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { useWaitForTransactionReceipt, useWriteContract } from "wagmi"
import "../../styles/_transaction-status.scss"

// Sends a transaction and follows it until it is confirmed or fails
export function useTransaction(onConfirmed?: () => void) {
  const { mutate, data: hash, isPending, error: sendError } = useWriteContract()
  const receipt = useWaitForTransactionReceipt({ hash })
  const queryClient = useQueryClient()
  const confirmedCallback = useRef(onConfirmed)
  confirmedCallback.current = onConfirmed

  useEffect(() => {
    if (!receipt.isSuccess) return
    // Reload contract data so pages show the result
    queryClient.invalidateQueries()
    confirmedCallback.current?.()
  }, [receipt.isSuccess, hash, queryClient])

  const isConfirming = !!hash && receipt.isLoading
  const error = sendError ?? receipt.error

  let message = ""
  let type = "pending"
  if (isPending) {
    // Websites cannot tell if a wallet is locked, so mention unlocking every time
    message = "Open your wallet to confirm the transaction. If it is locked, unlock it first."
  } else if (error) {
    type = "failed"
    message = error.message.includes("User rejected")
      ? "You rejected the transaction. Nothing was changed."
      : "Transaction failed: " + error.message.split("\n")[0]
  } else if (isConfirming) {
    message = "Waiting for the network to confirm..."
  } else if (receipt.isSuccess) {
    type = "confirmed"
    message = "Transaction confirmed."
  }

  return { send: mutate, isBusy: isPending || isConfirming, status: { type, message } }
}

export default function TransactionStatus({ type, message }: { type: string, message: string }) {
  if (message === "") return null
  return (
    <div className={`transaction-status ${type}`} role="status">
      {message}
    </div>
  )
}
