import time
from backend.services.llm_base import BaseLLM
from backend.metrics.metrics import compute_exact_match, compute_f1, compute_rouge

async def evaluate_qa(llm: BaseLLM, dataset_samples: list[dict]):
    """
    Evaluates a Question Answering task.
    dataset_samples should be a list of dicts: [{'question': '...', 'answer': '...'}, ...]
    """
    results = {
        'exact_match': 0,
        'f1': 0,
        'total_latency': 0,
        'total_samples': len(dataset_samples)
    }

    if not dataset_samples:
        return results

    predictions = []
    references = []

    for sample in dataset_samples:
        prompt = f"Answer the following question concisely.\nQuestion: {sample['question']}\nAnswer:"
        
        start_time = time.time()
        prediction = await llm.generate_response(prompt)
        latency = time.time() - start_time
        
        results['total_latency'] += latency
        predictions.append(prediction)
        references.append(sample['answer'])

        # Compute instance-level metrics
        results['exact_match'] += compute_exact_match(prediction, sample['answer'])
        results['f1'] += compute_f1(prediction, sample['answer'])

    # Aggregate
    results['exact_match'] /= len(dataset_samples)
    results['f1'] /= len(dataset_samples)
    results['avg_latency'] = results['total_latency'] / len(dataset_samples)
    
    # ROUGE
    results['rougeL'] = compute_rouge(predictions, references)

    return results

async def evaluate_summarization(llm: BaseLLM, dataset_samples: list[dict]):
    """
    Evaluates a Summarization task.
    dataset_samples should be a list of dicts: [{'text': '...', 'summary': '...'}, ...]
    """
    results = {
        'total_latency': 0,
        'total_samples': len(dataset_samples)
    }

    if not dataset_samples:
        return results

    predictions = []
    references = []

    for sample in dataset_samples:
        prompt = f"Summarize the following text in 1-2 sentences.\nText: {sample['text']}\nSummary:"
        
        start_time = time.time()
        prediction = await llm.generate_response(prompt)
        latency = time.time() - start_time
        
        results['total_latency'] += latency
        predictions.append(prediction)
        references.append(sample['summary'])

    results['avg_latency'] = results['total_latency'] / len(dataset_samples)
    
    # ROUGE is the primary metric for summarization
    results['rougeL'] = compute_rouge(predictions, references)

    return results
