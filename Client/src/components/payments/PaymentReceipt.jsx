import { useState } from "react";
import { Printer, Receipt, X } from "lucide-react";

import Button from "../ui/Button";

import {
  formatCurrency,
  formatPaymentDate,
  getMethodLabel,
} from "../../utils/paymentUtils";

const getReceiptRows = (payment) => [
  ["Receipt Number", payment.receiptNumber],
  ["Payment Date (IST)", formatPaymentDate(payment.paidAt)],
  ["Member Name", payment.memberName],
  ["Mobile Number", `+91 ${payment.memberPhone}`],
  ["Membership Plan", payment.planName],
  ["Payment Method", getMethodLabel(payment.method)],
  ["Transaction Reference", payment.transactionReference || "—"],
  ["Plan Price", formatCurrency(payment.planPriceInPaise)],
  ["Previously Paid", formatCurrency(payment.paidBeforeInPaise)],
  ["Payment Received", formatCurrency(payment.amountInPaise)],
  ["Total Paid at Receipt Time", formatCurrency(payment.paidAfterInPaise)],
  ["Balance at Receipt Time", formatCurrency(payment.balanceAfterInPaise)],
];

const PaymentReceipt = ({ payment, onClose }) => {
  const [error, setError] = useState("");

  const rows = getReceiptRows(payment);

  const handlePrint = () => {
    setError("");

    const popup = window.open(
      "",
      "_blank",
      "width=700,height=850"
    );

    if (!popup) {
      setError("Allow pop-ups in your browser to print the receipt.");
      return;
    }

    popup.opener = null;

    const doc = popup.document;

    doc.title = `AK Fitness - ${payment.receiptNumber}`;

    const style = doc.createElement("style");

    style.textContent = `
      body {
        font-family: Arial, sans-serif;
        color: #141416;
        background: white;
        max-width: 700px;
        margin: 30px auto;
        padding: 20px;
      }

      h1 {
        color: #C80E0E;
        margin-bottom: 5px;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 25px;
      }

      td {
        border-bottom: 1px solid #E2E6EC;
        padding: 12px 8px;
        overflow-wrap: anywhere;
      }

      td:last-child {
        text-align: right;
        font-weight: bold;
      }

      button {
        padding: 12px 24px;
        margin-top: 20px;
        background: #C80E0E;
        color: white;
        border: 0;
        cursor: pointer;
      }

      @media print {
        button { display: none; }
        body { margin: 0; padding: 0; }
      }
    `;

    doc.head.appendChild(style);

    const heading = doc.createElement("h1");
    heading.textContent = "AK FITNESS";

    const subtitle = doc.createElement("p");
    subtitle.textContent = "PAYMENT RECEIPT";

    const table = doc.createElement("table");

    rows.forEach(([label, value]) => {
      const row = table.insertRow();

      row.insertCell().textContent = label;
      row.insertCell().textContent = String(value ?? "—");
    });

    const footer = doc.createElement("p");

    footer.textContent =
      "Payment acknowledgment. Thank you for choosing AK Fitness.";

    const printButton = doc.createElement("button");

    printButton.textContent = "Print / Save as PDF";
    printButton.addEventListener("click", () => popup.print());

    doc.body.replaceChildren(
      heading,
      subtitle,
      table,
      footer,
      printButton
    );

    popup.focus();
  };

  return (
    <section className="rounded-sharp border border-border bg-secondary p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Receipt className="text-accent" size={25} />
          <h2 className="text-xl">Payment Receipt</h2>
        </div>

        <button
          type="button"
          aria-label="Close receipt"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center text-muted"
        >
          <X size={22} />
        </button>
      </div>

      <div className="mt-5 rounded-sharp border border-border bg-primary p-4 sm:p-6">
        <h3 className="font-display text-2xl font-bold">
          AK <span className="text-accent">FITNESS</span>
        </h3>

        <p className="mt-1 text-xs uppercase tracking-widest text-muted">
          Payment Acknowledgment
        </p>

        <dl className="mt-5 divide-y divide-border">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-2 gap-3 py-3 text-sm"
            >
              <dt className="text-muted">{label}</dt>

              <dd className="min-w-0 wrap-break-word text-right font-semibold">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 border-t border-border pt-4 text-center">
          <p className="text-xs text-muted">
            Amount Received
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-green-700 dark:text-green-400">
            {formatCurrency(payment.amountInPaise)}
          </p>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 text-sm text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <Button
        fullWidth
        leftIcon={Printer}
        className="mt-4"
        onClick={handlePrint}
      >
        Print / Save Receipt
      </Button>
    </section>
  );
};

export default PaymentReceipt;