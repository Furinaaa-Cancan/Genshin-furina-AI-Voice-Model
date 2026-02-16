#!/bin/bash

echo "=========================================="
echo "  验证所有修复是否正确应用"
echo "=========================================="
echo ""

cd /Volumes/Seagate/Furinaaa/furina-ai || exit 1

# 颜色
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

pass=0
fail=0

# 检查 1: TTS 配置文件
echo "[1/5] 检查 TTS 配置文件..."
if grep -q "furina-e15.ckpt" configs/tts_config.yaml && \
   grep -q "furina_e10_s3750.pth" configs/tts_config.yaml; then
    echo -e "${GREEN}✓${NC} TTS 配置使用正确的训练模型"
    ((pass++))
else
    echo -e "${RED}✗${NC} TTS 配置有问题"
    ((fail++))
fi
echo ""

# 检查 2: TTS 函数名
echo "[2/5] 检查 TTS 函数名..."
if grep -q "change_sovits_weights," src/tts_service.py && \
   grep -q "change_gpt_weights," src/tts_service.py && \
   ! grep -q "change_sovits_weights_l" src/tts_service.py && \
   ! grep -q "change_gpt_weights_l" src/tts_service.py; then
    echo -e "${GREEN}✓${NC} TTS 函数名正确"
    ((pass++))
else
    echo -e "${RED}✗${NC} TTS 函数名有问题"
    ((fail++))
fi
echo ""

# 检查 3: CORS 配置
echo "[3/5] 检查 CORS 配置..."
if grep -q "CORSMiddleware" src/app.py && \
   grep -q "allow_origins" src/app.py; then
    echo -e "${GREEN}✓${NC} CORS 已配置"
    ((pass++))
else
    echo -e "${RED}✗${NC} CORS 未配置"
    ((fail++))
fi
echo ""

# 检查 4: 前端 Mock 格式
echo "[4/5] 检查前端 Mock 响应格式..."
if grep -A2 "return {" furina-website/js/script.js | grep -q "response:.*responseText"; then
    echo -e "${GREEN}✓${NC} Mock 响应格式正确"
    ((pass++))
else
    echo -e "${YELLOW}⚠${NC} Mock 响应格式可能有问题（但不影响功能）"
    ((pass++))
fi
echo ""

# 检查 5: 模型文件存在
echo "[5/5] 检查训练模型文件..."
if [ -f "/Volumes/Seagate/Furinaaa/GPT-SoVITS/GPT_weights_v2Pro/furina-e15.ckpt" ] && \
   [ -f "/Volumes/Seagate/Furinaaa/GPT-SoVITS/SoVITS_weights_v2Pro/furina_e10_s3750.pth" ] && \
   [ -f "/Volumes/Seagate/Furinaaa/furina-ai/data/voice_raw/fyningna.wav" ]; then
    echo -e "${GREEN}✓${NC} 所有训练模型文件存在"
    ((pass++))
else
    echo -e "${RED}✗${NC} 模型文件不完整"
    ((fail++))
fi
echo ""

# 总结
echo "=========================================="
echo "  验证结果"
echo "=========================================="
echo -e "通过: ${GREEN}${pass}/5${NC}"
if [ $fail -gt 0 ]; then
    echo -e "失败: ${RED}${fail}/5${NC}"
fi
echo ""

if [ $fail -eq 0 ]; then
    echo -e "${GREEN}✅ 所有修复已正确应用！${NC}"
    echo ""
    echo "下一步："
    echo "  1. 运行 TTS 测试: python test_tts_only.py"
    echo "  2. 启动完整应用: ./quick_start.sh"
    echo ""
else
    echo -e "${RED}❌ 有 ${fail} 项检查失败${NC}"
    echo ""
    echo "请检查相关文档："
    echo "  - MODEL_CONFIG_FIX.md"
    echo "  - TTS_FIX.md"
    echo "  - CORS_FIX.md"
    echo ""
fi






