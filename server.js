const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const teams = {
    "Team_01": { name: "Team Alpha", scores: [] },
    "Team_02": { name: "Team Beta", scores: [] },
    "Team_03": { name: "Team Gamma", scores: [] },
    "Team_04": { name: "Team Delta", scores: [] },
    "Team_05": { name: "Team Epsilon", scores: [] }
};

function getLeaderboard() {
    const leaderboard = Object.keys(teams).map(id => {
        const team = teams[id];
        let averageScore = 0;
        
        if (team.scores.length > 0) {
            const totalScore = team.scores.reduce((sum, current) => sum + current, 0);
            averageScore = (totalScore / team.scores.length).toFixed(2);
        }
        
        return { id, name: team.name, averageScore: parseFloat(averageScore) };
    });

    return leaderboard.sort((a, b) => b.averageScore - a.averageScore).slice(0, 10);
}

io.on('connection', (socket) => {
    console.log('A user connected');
    
    socket.emit('update_leaderboard', getLeaderboard());

    socket.on('submit_score', (data) => {
        const { teamId, innovation, codeQuality, presentation } = data;
        
        if (teams[teamId]) {
            const total = parseInt(innovation) + parseInt(codeQuality) + parseInt(presentation);
            teams[teamId].scores.push(total);
            
            io.emit('update_leaderboard', getLeaderboard());
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});