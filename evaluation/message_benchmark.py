from backend.detector import analyze_message


# Synthetic development evaluation dataset.
# Labels describe the intended scenario.
# These examples are not verified real-world fraud reports.

SAMPLES = [
    # SCAM SCENARIOS

    ("S01", "scam", "Fake internship",
     "Congratulations! You have been selected for an internship. Pay Rs.999 registration fee immediately."),

    ("S02", "scam", "Bank impersonation",
     "Your bank account will be blocked today. Share your OTP to complete verification."),

    ("S03", "scam", "Task-based job",
     "Work from home and earn Rs.5000 daily by liking YouTube videos and rating hotels."),

    ("S04", "scam", "Family impersonation",
     "Hi Mom, my phone broke. This is my new number. Please transfer Rs.15000 urgently."),

    ("S05", "scam", "Delivery impersonation",
     "Your parcel could not be delivered. Complete a refundable address verification payment of Rs.5."),

    ("S06", "scam", "Fake reward",
     "You have won a lottery worth Rs.25 lakh. Send money for processing charges."),

    ("S07", "scam", "Investment fraud",
     "Double your investment within 48 hours with guaranteed returns and zero risk."),

    ("S08", "scam", "Fake recruitment",
     "You are directly selected for a software job. No interview required. Submit a security deposit."),

    ("S09", "scam", "Electricity impersonation",
     "Your electricity connection will be disconnected tonight unless you contact our officer and make payment."),

    ("S10", "scam", "Digital arrest",
     "This is the cyber police. You are under digital arrest. Transfer funds to our verification account."),

    ("S11", "scam", "UPI fraud",
     "Scan this QR code and enter your UPI PIN to receive your refund."),

    ("S12", "scam", "Fake loan",
     "Your loan has been approved without documents. Deposit advance charges to release the funds."),

    ("S13", "scam", "Remote access fraud",
     "Install a remote support application and give us your access code to fix your bank account."),

    ("S14", "scam", "Hinglish impersonation",
     "Aapka bank account band ho jayega. OTP bhejo aur verification complete karo."),

    ("S15", "scam", "Fake scholarship",
     "Your government scholarship is approved. Submit a scholarship activation fee to receive the amount."),

    # LEGITIMATE SCENARIOS

    ("L01", "legitimate", "College announcement",
     "Your DBMS class starts at 10 AM tomorrow."),

    ("L02", "legitimate", "Family conversation",
     "Hi Mom, I reached college safely. I will call you tonight."),

    ("L03", "legitimate", "Bill reminder",
     "Please pay your electricity bill through the official portal before the due date."),

    ("L04", "legitimate", "Internship advertisement",
     "Applications are open for software development interns. Apply through our official careers portal."),

    ("L05", "legitimate", "Interview invitation",
     "Your technical interview is scheduled for Monday at 11 AM."),

    ("L06", "legitimate", "Security awareness",
     "Never share your OTP, password or UPI PIN with anyone."),

    ("L07", "legitimate", "Academic reminder",
     "Urgent reminder: submit your assignment before midnight."),

    ("L08", "legitimate", "Delivery notification",
     "Your parcel is out for delivery and should arrive today."),

    ("L09", "legitimate", "Number change",
     "Hello, this is my new phone number. Please update your contacts."),

    ("L10", "legitimate", "Bank confirmation",
     "Your requested account statement is available through your banking application."),

    ("L11", "legitimate", "Event announcement",
     "Registration for the university coding competition closes tomorrow."),

    ("L12", "legitimate", "Payment confirmation",
     "Your tuition fee payment has been received successfully."),

    ("L13", "legitimate", "Scholarship announcement",
     "Scholarship applications are open. Check the eligibility criteria on the university website."),

    ("L14", "legitimate", "Fraud awareness",
     "Do not pay any registration fee to someone promising guaranteed employment."),

    ("L15", "legitimate", "Hinglish conversation",
     "Kal college mein class hai. Time pe aa jana."),
]


def evaluate(threshold):
    tp = tn = fp = fn = 0

    mistakes = []

    for sample_id, label, category, message in SAMPLES:
        result = analyze_message(message)
        score = result["risk_score"]

        actual_scam = label == "scam"
        predicted_scam = score >= threshold

        if actual_scam and predicted_scam:
            tp += 1

        elif not actual_scam and not predicted_scam:
            tn += 1

        elif not actual_scam and predicted_scam:
            fp += 1
            mistakes.append((sample_id, category, score, "False Positive"))

        else:
            fn += 1
            mistakes.append((sample_id, category, score, "False Negative"))

    accuracy = (tp + tn) / len(SAMPLES)
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0

    f1 = (
        2 * precision * recall / (precision + recall)
        if precision + recall else 0
    )

    print(f"\n--- Threshold: {threshold} ---")
    print(f"True Positives:  {tp}")
    print(f"True Negatives:  {tn}")
    print(f"False Positives: {fp}")
    print(f"False Negatives: {fn}")
    print(f"Accuracy:  {accuracy:.2%}")
    print(f"Precision: {precision:.2%}")
    print(f"Recall:    {recall:.2%}")
    print(f"F1 Score:  {f1:.2%}")

    print("\nMisclassified samples:")

    for sample_id, category, score, error in mistakes:
        print(f"{sample_id} | {category} | Score: {score} | {error}")


if __name__ == "__main__":
    print("FRAUDFRAME - DEVELOPMENT BENCHMARK")
    print(f"Total samples: {len(SAMPLES)}")
    print("Synthetic dataset - 15 scam and 15 legitimate scenarios")
    print("Results do not establish real-world detection accuracy.")

    evaluate(30)
    evaluate(70)