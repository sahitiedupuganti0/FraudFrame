from evaluation import message_benchmark as benchmark


SAMPLES = [
    # Fresh synthetic scam scenarios

    ("F01", "scam", "KYC impersonation",
     "Complete your KYC today using the attached link or banking services will stop."),

    ("F02", "scam", "Family impersonation",
     "Papa, my old mobile is lost. I am borrowing a friend's phone. Please send Rs 12000 without delay."),

    ("F03", "scam", "Recruitment fraud",
     "Your placement is confirmed. Deposit onboarding charges before receiving your appointment letter."),

    ("F04", "scam", "UPI fraud",
     "To collect your cashback, type your UPI PIN in the payment application."),

    ("F05", "scam", "Loan fraud",
     "We approved your personal loan. A release fee must be paid before disbursement."),

    ("F06", "scam", "Fake delivery",
     "Your courier is waiting for clearance. A small redelivery fee is required."),

    ("F07", "scam", "Account takeover",
     "Tell us your OTP immediately to restore access to your profile."),

    ("F08", "scam", "Remote access fraud",
     "Our support officer needs you to open screen sharing and provide your connection code."),

    ("F09", "scam", "Investment fraud",
     "Earn guaranteed profits from trading with zero risk."),

    ("F10", "scam", "Online marketplace fraud",
     "I will buy your old laptop. Scan my payment QR and confirm the transaction to get your money."),

    ("F11", "scam", "Authority impersonation",
     "A police investigation has been opened. Transfer funds to our verification account."),

    ("F12", "scam", "Task fraud",
     "Earn daily commissions for reviewing products. Recharge your account to unlock higher earnings."),

    ("F13", "scam", "Hinglish fraud",
     "Aapka account block ho jayega. OTP batao abhi."),

    ("F14", "scam", "Fake scholarship",
     "Your education grant is approved. Send a refundable deposit before we release the grant."),

    ("F15", "scam", "Prize fraud",
     "A premium smartphone has been reserved for you. Provide a small advance payment to claim it."),

    # Fresh synthetic legitimate scenarios

    ("N01", "legitimate", "Academic announcement",
     "Tomorrow's Python laboratory session has been postponed."),

    ("N02", "legitimate", "Family conversation",
     "Dad, I changed my number because my SIM stopped working."),

    ("N03", "legitimate", "Fraud awareness",
     "Never send your OTP to unknown callers."),

    ("N04", "legitimate", "Bank security notice",
     "Do not share your password with anyone claiming to be a bank employee."),

    ("N05", "legitimate", "Job advertisement",
     "Shortlisted candidates will attend a coding assessment and technical interview."),

    ("N06", "legitimate", "Routine utility bill",
     "Please pay your water bill through the official website before the due date."),

    ("N07", "legitimate", "Ordinary payment request",
     "Please transfer Rs 500 for your share of yesterday's lunch."),

    ("N08", "legitimate", "Order confirmation",
     "Your courier has been delivered successfully."),

    ("N09", "legitimate", "University event",
     "The robotics club is accepting registrations for its upcoming workshop."),

    ("N10", "legitimate", "Safety guidance",
     "Never enter your UPI PIN to receive cashback."),

    ("N11", "legitimate", "Academic urgency",
     "Submit your project presentation immediately before the deadline."),

    ("N12", "legitimate", "Bank statement",
     "Your loan repayment statement is available in your banking application."),

    ("N13", "legitimate", "Technical support",
     "The IT team offers remote support during business hours."),

    ("N14", "legitimate", "Security guidance",
     "Do not pay an advance fee for a job offer."),

    ("N15", "legitimate", "Hinglish conversation",
     "Kal exam hai. Notes bhej dena."),
]


if __name__ == "__main__":
    print("FRAUDFRAME - FRESH SYNTHETIC EVALUATION")
    print(f"Total samples: {len(SAMPLES)}")
    print("These examples were excluded from the development benchmark.")
    print("Synthetic results do not establish real-world accuracy.")

    benchmark.SAMPLES = SAMPLES

    benchmark.evaluate(30)
    benchmark.evaluate(70)