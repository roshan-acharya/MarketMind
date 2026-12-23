import ollama

MODEL_NAME = "Jadio/Qwen3_4b_instruct_q4km"

def run_llm(prompt: str) -> str:
    response = ollama.chat(
        model=MODEL_NAME,
        messages=[
            {"role": "user", "content": prompt}
        ],
        options={
            "temperature": 0.7,
            "num_predict": 2000,
        },
    )
    return response["message"]["content"]