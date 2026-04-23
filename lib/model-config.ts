import modelConfig from "@/config/models.json";

export type ModelConfig = typeof modelConfig;

export function getModelConfig(): ModelConfig {
  return modelConfig;
}
