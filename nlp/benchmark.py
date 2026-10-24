"""
PhishLens NLP — Latency & Throughput Benchmark
Measures execution time of email parsing, URL feature extraction,
and overall NLP pipeline across multiple input sizes.
"""

import time
import os
from .analyze import analyze_email

os.environ["PHISHLENS_FAST_MODE"] = "1"


def run_benchmark(iterations: int = 100):
    sample_text = (
        "Subject: Urgent: Verify your Apple account immediately\n"
        "From: service@app1e-security.tk\n\n"
        "Dear Customer, your Apple ID was used from a new device. "
        "Confirm your identity within 24 hours at http://app1e-verify.xyz/login "
        "or your account will be suspended."
    )

    print(f"Running PhishLens NLP benchmark ({iterations} iterations)...")
    start_time = time.perf_counter()

    for _ in range(iterations):
        _ = analyze_email(sample_text)

    elapsed = time.perf_counter() - start_time
    avg_latency_ms = (elapsed / iterations) * 1000
    throughput = iterations / elapsed

    print("==========================================")
    print("       PhishLens NLP Benchmark Results     ")
    print("==========================================")
    print(f"Total Iterations:      {iterations}")
    print(f"Total Time:            {elapsed:.3f} s")
    print(f"Average Latency:       {avg_latency_ms:.2f} ms / email")
    print(f"Throughput:            {throughput:.1f} emails / sec")
    print("==========================================")


if __name__ == "__main__":
    run_benchmark(50)
