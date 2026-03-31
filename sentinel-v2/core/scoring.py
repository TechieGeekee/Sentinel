# Core scoring algorithm
def calculate_trust_score(api_flags: int, heuristic_flags: int, ai_confidence: int) -> dict:
    """
    api_flags: 50% weight. 1 flag = major penalty
    heuristic_flags: 20% weight.
    ai_confidence: 30% weight. AI's risk assessment (0-100 where 100 is highly risky)
    Returns a score from 0-100 (100 = Safe, 0 = Malicious)
    """
    
    # Base score
    score = 100.0

    # API Deductions (50%)
    if api_flags > 0:
        score -= min(50, api_flags * 25)
        
    # Heuristics Deductions (20%)
    if heuristic_flags > 0:
        score -= min(20, heuristic_flags * 10)
        
    # AI Deductions (30%)
    ai_deduction = (ai_confidence / 100) * 30
    score -= ai_deduction
    
    final_score = max(0, int(score))
    
    tier = "Safe"
    if final_score < 30:
        tier = "Malicious"
    elif final_score <= 69:
        tier = "Suspicious"
        
    return {
        "score": final_score,
        "tier": tier
    }
