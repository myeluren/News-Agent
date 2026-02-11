const express = require('express');
const axios = require('axios');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 5000;

const API_KEY = "14be66cb24c062667b407ce39aafda87";
const API_URL = `https://apis.tianapi.com/douyinhot/index?key=${API_KEY}`;

app.use(cors());
app.use(express.static(path.join(__dirname, 'templates'))); // 虽然叫 templates，但在 Express 中我们作为静态目录使用

function analyzeTrend(word) {
    const interestingScore = Math.min(80, 40 + word.length * 2);
    const usefulScore = Math.min(20, 10 + (word.length % 5) * 2);
    const totalScore = interestingScore + usefulScore;
    
    let status = "良好";
    if (totalScore > 80) status = "优秀";
    else if (totalScore < 60) status = "一般";

    return {
        name: `${word}助手`,
        core_function: `基于“${word}”热点的自动化内容创作与互动工具。`,
        target_user: "短视频创作者、营销号、相关兴趣群体",
        score: totalScore,
        status: status,
        context: `当前抖音热搜话题“${word}”，引发了广泛的社会关注和讨论。`
    };
}

app.get('/api/trends', async (req, res) => {
    try {
        const response = await axios.get(API_URL);
        const data = response.data;
        if (data.code === 200) {
            const rawList = data.result.list || [];
            const processedList = rawList.slice(0, 10).map(item => {
                const word = item.word;
                return {
                    title: word,
                    hotindex: item.hotindex,
                    analysis: analyzeTrend(word)
                };
            });
            res.json({ success: true, data: processedList, date: new Date().toISOString().split('T')[0] });
        } else {
            res.json({ success: false, message: data.msg || "获取数据失败" });
        }
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'templates', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
