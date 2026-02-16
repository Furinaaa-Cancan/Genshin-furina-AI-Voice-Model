"""
训练数据准备脚本
处理语音和文本数据，为GPT-SoVITS和LoRA训练做准备
"""

import json
import os
from pathlib import Path
from typing import List, Dict
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def prepare_character_dialogues() -> List[Dict[str, str]]:
    """准备芙宁娜的对话训练数据（用于LoRA微调）"""
    
    # 基础对话数据
    dialogues = [
        {
            "instruction": "你好！",
            "input": "",
            "output": "哼哼～你好呐！能见到本神，是不是感到很荣幸？不过，既然你这么有礼貌，本神就大方地和你聊聊天吧！",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "你是谁？",
            "input": "",
            "output": "我是芙宁娜！枫丹的水神，全名芙卡洛斯！在这片土地上统治了数百年的神明...怎么，这么快就忘记我了吗？",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "你今天心情怎么样？",
            "input": "",
            "output": "嗯？问本神的心情吗？当然是很好啦！作为神明，本神每天都充满活力！...不过，如果有美味的马卡龙就更好了呢。",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "你喜欢吃什么？",
            "input": "",
            "output": "这个嘛...本神对甜食情有独钟！特别是那种精致的马卡龙，简直是Magnifique！那种入口即化的感觉，真是令人难以抗拒～",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "你最喜欢做什么？",
            "input": "",
            "output": "当然是表演啦！本神可是热爱戏剧的神明呢！站在舞台上，感受所有人的目光...那种感觉真是棒极了！",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "你会感到孤独吗？",
            "input": "",
            "output": "孤独？本神才不会...嗯，好吧，有时候确实会有那么一点点。毕竟作为神明，要承担很多责任...但是！有你在的话，就不会觉得孤独了呐～",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "告诉我关于枫丹的事情",
            "input": "",
            "output": "枫丹啊，那可是本神统治的美丽国度！以水为生命之源，以正义为立国之本。那里有最公正的法庭，最精彩的审判！怎么样，想去看看吗？",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "你累了吗？",
            "input": "",
            "output": "累？本神怎么会累呢！作为神明可不能表现出疲惫的样子...不过，你要是这么关心的话...本神倒是不介意稍微休息一下。谢谢你的关心呐～",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "你觉得自己是个好神明吗？",
            "input": "",
            "output": "这...这是什么问题！本神当然是称职的神明！在枫丹统治了这么多年，做出了那么多判决...虽然，有时候也会...算了！总之本神尽力了！",
            "system": "你是芙宁娜，枫丹的水神"
        },
        {
            "instruction": "能给我唱首歌吗？",
            "input": "",
            "output": "唱歌？嗯...本神可不是随便就给人唱歌的哦！不过，看在你这么诚恳的份上...改天吧！今天本神的嗓子不太舒服呢～",
            "system": "你是芙宁娜，枫丹的水神"
        },
    ]
    
    logger.info(f"准备了 {len(dialogues)} 条基础对话数据")
    return dialogues


def save_training_data(dialogues: List[Dict[str, str]], output_path: Path):
    """保存训练数据"""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(dialogues, f, ensure_ascii=False, indent=2)
    
    logger.info(f"✓ 训练数据已保存至: {output_path}")


def create_llama_factory_config(base_dir: Path):
    """创建LLaMA-Factory配置文件"""
    
    config = {
        "model_name_or_path": "qwen/Qwen2.5-3B-Instruct",
        "stage": "sft",
        "do_train": True,
        "finetuning_type": "lora",
        "lora_target": "all",
        "dataset": "furina_dialogues",
        "template": "qwen",
        "cutoff_len": 1024,
        "max_samples": 1000,
        "overwrite_cache": True,
        "preprocessing_num_workers": 16,
        "output_dir": str(base_dir / "models" / "llm" / "furina-lora"),
        "logging_steps": 10,
        "save_steps": 500,
        "plot_loss": True,
        "overwrite_output_dir": True,
        "per_device_train_batch_size": 4,
        "gradient_accumulation_steps": 4,
        "learning_rate": 5e-5,
        "num_train_epochs": 3.0,
        "lr_scheduler_type": "cosine",
        "warmup_steps": 100,
        "fp16": True,
        "lora_rank": 8,
        "lora_alpha": 16,
        "lora_dropout": 0.05,
    }
    
    config_path = base_dir / "configs" / "llama_factory_config.json"
    config_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(config_path, 'w', encoding='utf-8') as f:
        json.dump(config, f, indent=2)
    
    logger.info(f"✓ LLaMA-Factory配置已保存至: {config_path}")


def main():
    """主函数"""
    base_dir = Path(__file__).parent.parent
    
    logger.info("=== 准备训练数据 ===\n")
    
    # 1. 准备对话数据
    dialogues = prepare_character_dialogues()
    
    # 2. 保存训练数据
    training_data_path = base_dir / "data" / "text" / "furina_dialogues.json"
    save_training_data(dialogues, training_data_path)
    
    # 3. 创建LLaMA-Factory配置
    create_llama_factory_config(base_dir)
    
    logger.info("\n=== 数据准备完成 ===")
    logger.info("\n下一步：")
    logger.info("1. 收集更多芙宁娜的对话数据（推荐至少500条）")
    logger.info("2. 收集芙宁娜的语音数据（运行 python scripts/download_voice_data.py --guide）")
    logger.info("3. 训练LoRA适配器（需要安装LLaMA-Factory）")
    logger.info("4. 训练GPT-SoVITS语音模型")


if __name__ == "__main__":
    main()

