const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwVr7Wq12wy7S2tq8gcaNRxqc4zC53NSuQ7US7jM6kWyjv5HhNTgWczyeXQcoy8GjhG8w/exec";

let transactionCount = 0;

document.getElementById('billingForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('customerName').value.trim();
    const consumptionInput = parseFloat(document.getElementById('consumption').value);
    const customerType = document.getElementById('customerType').value;
    const statusMsg = document.getElementById('statusMsg');
    const submitBtn = document.getElementById('submitBtn');

    if (!nameInput || isNaN(consumptionInput) || consumptionInput < 0 || !customerType) {
        alert("Please provide valid inputs.");
        return;
    }

    let remainingConsumption = consumptionInput;
    let grossAmount = 0;

    const tiers = [
        { limit: 20, rate: 25.00 },
        { limit: 20, rate: 35.00 },
        { limit: 20, rate: 45.00 },
        { limit: Infinity, rate: 60.00 }
    ];

    for (let i = 0; i < tiers.length; i++) {
        if (remainingConsumption <= 0) break;

        let currentTierUnits = Math.min(remainingConsumption, tiers[i].limit);
        grossAmount += currentTierUnits * tiers[i].rate;
        remainingConsumption -= currentTierUnits;
    }

    let discountPercentage = 0;
    
    switch(customerType) {
        case "Senior Citizen":
            discountPercentage = 0.25;
            break;
        case "Solo Parent":
            discountPercentage = 0.15;
            break;
        case "Regular":
        default:
            discountPercentage = 0;
            break;
    }

    let discountAmount = grossAmount * discountPercentage;
    let totalAmount = grossAmount - discountAmount;

    transactionCount++;
    document.getElementById('txCount').innerText = transactionCount;

    const outputArea = document.getElementById('statementOutput');
    const timestamp = new Date().toLocaleString();

    outputArea.innerHTML = `
        <div class="receipt-title">Official Receipt</div>
        <div class="receipt-row"><span>Date/Time:</span> <span>${timestamp}</span></div>
        <div class="receipt-row"><span>Customer Name:</span> <strong>${nameInput}</strong></div>
        <div class="receipt-row"><span>Classification:</span> <span>${customerType}</span></div>
        <div class="receipt-row"><span>Consumption:</span> <span>${consumptionInput.toFixed(2)} m³</span></div>
        <hr style="border: none; border-top: 1px dashed var(--border); margin: 15px 0;">
        <div class="receipt-row"><span>Gross Amount:</span> <span>₱${grossAmount.toFixed(2)}</span></div>
        <div class="receipt-row"><span>Discount Applied:</span> <span style="color: #dc2626;">-₱${discountAmount.toFixed(2)}</span></div>
        <div class="receipt-row total"><span>Total Payable:</span> <span>₱${totalAmount.toFixed(2)}</span></div>
    `;

    if (WEB_APP_URL === "https://script.google.com/macros/s/AKfycbwVr7Wq12wy7S2tq8gcaNRxqc4zC53NSuQ7US7jM6kWyjv5HhNTgWczyeXQcoy8GjhG8w/exec") {
        statusMsg.style.color = "red";
        statusMsg.innerText = "Please try again.";
        return;
    }

    statusMsg.style.color = "#2563eb";
    statusMsg.innerText = "Saving transaction...";
    submitBtn.disabled = true;

    const payload = {
        timestamp: timestamp,
        customerName: nameInput,
        consumption: consumptionInput,
        customerType: customerType,
        grossAmount: grossAmount,
        discountAmount: discountAmount,
        totalAmount: totalAmount
    };

    fetch(WEB_APP_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
    .then(() => {
        statusMsg.style.color = "#16a34a";
        statusMsg.innerText = "Transaction successfully saved!";
        submitBtn.disabled = false;
    })
    .catch(error => {
        console.error("Error:", error);
        statusMsg.style.color = "#dc2626";
        statusMsg.innerText = "Failed to save transaction.";
        submitBtn.disabled = false;
    });
});