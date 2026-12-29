import { env, pipeline } from "@huggingface/transformers";
env.allowLocalModels = false;
env.backends.onnx.wasm!.numThreads = 1;
self.onmessage = async ({ data: { question, evidence } }) => {
  try {
    const embed = await pipeline(
      "feature-extraction",
      "Xenova/paraphrase-multilingual-MiniLM-L12-v2",
      {
        revision: "2c4055b12046f11709e9df2c122e59ffbdc2f900",
        device: "wasm",
        dtype: "q8",
        progress_callback: (x: any) => {
          if (x.status === "progress" && x.file.endsWith(".onnx"))
            self.postMessage({ progress: Math.round(x.progress) });
        },
      },
    );
    self.postMessage({ progress: 100 });
    const vectors = await embed([question, ...evidence], {
      pooling: "mean",
      normalize: true,
    });
    const [query, ...passages] = vectors.tolist() as number[][];
    const scores = passages.map((p) =>
      p.reduce((sum, v, i) => sum + v * query[i], 0),
    );
    const best = Math.max(...scores);
    self.postMessage({ choice: best > 0.12 ? scores.indexOf(best) + 1 : 0 });
  } catch {
    self.postMessage({ error: true });
  }
};
