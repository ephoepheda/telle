// Basic Navigation Logic
function navigateTo(screenId) {
    // Hide all screens
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });

    // Show target screen
    const target = document.getElementById(screenId);
    if(target) {
        // Small delay to allow CSS reset if needed, though translation handles it smoothly
        target.classList.add('active');
    }
}

// Balances Masking Logic
let isMasked = false;
const actualBalances = {
    main: "20,453.50",
    endekise: "3,200.50",
    reward: "150.00"
};

function toggleMasks() {
    isMasked = !isMasked;
    const icons = document.querySelectorAll('.eye-icon');
    const amounts = document.querySelectorAll('.bal-amount');
    
    // Toggle Icon
    icons.forEach(icon => {
        icon.textContent = isMasked ? 'visibility_off' : 'visibility';
    });

    // Toggle Amounts
    amounts.forEach((el, index) => {
        if(isMasked) {
            el.textContent = "******";
            el.classList.add('masked');
        } else {
            el.classList.remove('masked');
            if (index === 0) el.textContent = actualBalances.main;
            else if (index === 1) el.textContent = actualBalances.endekise;
            else if (index === 2) el.textContent = actualBalances.reward;
        }
    });
}

// Download Toast Logic
function triggerDownload() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Share Bottom Sheet Logic
function openShareSheet() {
    document.getElementById('share-overlay').classList.add('show');
    document.getElementById('share-sheet').classList.add('show');
}

function closeShareSheet() {
    document.getElementById('share-overlay').classList.remove('show');
    document.getElementById('share-sheet').classList.remove('show');
}

// Transfer to Bank Logic
let selectedBank = null;

function openBankSheet() {
    document.getElementById('bank-overlay').classList.add('show');
    document.getElementById('bank-sheet').classList.add('show');
}

function closeBankSheet() {
    document.getElementById('bank-overlay').classList.remove('show');
    document.getElementById('bank-sheet').classList.remove('show');
}

function selectBank(bankName) {
    selectedBank = bankName;
    document.getElementById('selected-bank-text').textContent = bankName;
    closeBankSheet();
    checkTransferForm();
}

function checkTransferForm() {
    const accNum = document.getElementById('account-num').value;
    const recName = document.getElementById('recipient-name').value;
    const nextBtn = document.getElementById('btn-transfer-next');
    
    if (selectedBank && accNum.length >= 4 && recName.length >= 2) { // Basic validation
        nextBtn.classList.remove('disabled');
    } else {
        nextBtn.classList.add('disabled');
    }
}

function submitTransfer() {
    const nextBtn = document.getElementById('btn-transfer-next');
    if (!nextBtn.classList.contains('disabled')) {
        const accNum = document.getElementById('account-num').value;
        const recName = document.getElementById('recipient-name').value;
        
        document.getElementById('amount-recipient-name').textContent = recName.toUpperCase();
        document.getElementById('amount-bank-details').textContent = `${selectedBank} (${accNum})`;
        
        // Reset amount
        document.getElementById('transfer-amount').value = "";
        
        // Update balance display on amount screen
        document.getElementById('amount-balance-val').textContent = `Balance: ${actualBalances.main}(ETB)`;
        
        navigateTo('amount-screen');
    }
}

// Keypad logic for Amount Screen
function keypadPress(val) {
    const input = document.getElementById('transfer-amount');
    if (val === '.' && input.value.includes('.')) return;
    if (input.value === "" && val === '.') input.value = "0.";
    else if (input.value === "0" && val !== '.') input.value = val;
    else input.value += val;
}

function keypadDel() {
    const input = document.getElementById('transfer-amount');
    input.value = input.value.slice(0, -1);
    if(input.value === "") input.value = "0";
}

function executeTransfer() {
    const input = document.getElementById('transfer-amount').value;
    if (input && parseFloat(input) > 0) {
        let amount = parseFloat(input);
        let fee = amount <= 100 ? 1 : 3;
        let totalDeduction = amount + fee;

        // Populate receipt
        const recipient = document.getElementById('amount-recipient-name').textContent;
        document.getElementById('receipt-amount-val').textContent = `-${totalDeduction.toFixed(2)}`;
        document.getElementById('receipt-to').textContent = recipient;
        document.getElementById('receipt-account').textContent = document.getElementById('account-num').value;
        document.getElementById('receipt-bank').textContent = selectedBank;
        
        // Generate and update transaction ID
        document.getElementById('receipt-trans-id').textContent = generateTransactionId();
        
        // Add to Transaction History
        const transactionList = document.getElementById('transactions-list');
        if (transactionList) {
            const now = new Date();
            const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth()+1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
            
            const newTicket = `
                <div class="msg-ticket">
                    <div class="msg-ticket-top">
                        <div class="msg-dot"></div>
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <div class="msg-icon">
                                <span class="material-symbols-outlined">check</span>
                            </div>
                            <div class="msg-info">
                                <div class="msg-type">Transfer to Bank</div>
                                <div class="msg-amount">-${totalDeduction.toFixed(2)}</div>
                            </div>
                        </div>
                    </div>
                    <div class="msg-ticket-divider"></div>
                    <div class="msg-ticket-bottom">
                        <div class="msg-detail">Transaction Time: ${dateStr}</div>
                        <div class="msg-detail">Transaction To: ${recipient}</div>
                    </div>
                </div>
            `;
            transactionList.insertAdjacentHTML('afterbegin', newTicket);
        }

        navigateTo('receipt-screen');
    }
}

function generateTransactionId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 10; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

// QR Code Modal Logic
function showQRCode() {
    const txId = document.getElementById('receipt-trans-id').textContent;
    const amount = document.getElementById('receipt-amount-val').textContent;
    const to = document.getElementById('receipt-to').textContent;
    const bank = document.getElementById('receipt-bank').textContent;
    
    // Create a data string for the QR code
    const qrData = `Transaction: ${txId}\nAmount: ${amount} ETB\nTo: ${to}\nBank: ${bank}\nVerified via telebirr`;
    
    // Use a public API to generate the QR code image
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;
    
    document.getElementById('receipt-qr-img').src = qrUrl;
    document.getElementById('qr-modal').classList.add('show');
}

function closeQRModal() {
    document.getElementById('qr-modal').classList.remove('show');
}

// PIN Keypad Logic (6 digits)
let currentPin = "";

function pinKeyPress(val) {
    if (currentPin.length < 6) {
        currentPin += val;
        renderPinDots();
        
        if (currentPin.length === 6) {
            setTimeout(() => {
                navigateTo('home-screen');
                // Reset for next time
                currentPin = "";
                renderPinDots();
            }, 300);
        }
    }
}

function pinKeyDel() {
    if (currentPin.length > 0) {
        currentPin = currentPin.slice(0, -1);
        renderPinDots();
    }
}

function renderPinDots() {
    const dots = document.querySelectorAll('.pin-dot');
    dots.forEach((dot, index) => {
        if (index < currentPin.length) {
            dot.classList.add('filled');
        } else {
            dot.classList.remove('filled');
        }
    });
}


// Init Setup on Load
document.addEventListener('DOMContentLoaded', () => {
    // Ensure only login is active initially
    navigateTo('login-screen');
});
