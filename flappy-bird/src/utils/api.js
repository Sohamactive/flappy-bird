const API_BASE_URL = 'http://localhost:8000';

export const api = {
    // Create a new user
    async createUser(username) {
        const response = await fetch(`${API_BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to create user');
        }

        return response.json();
    },

    // Get user information
    async getUser(username) {
        const response = await fetch(`${API_BASE_URL}/users/${username}`);

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to get user');
        }

        return response.json();
    },

    // Update user's score
    async updateScore(username, score) {
        const response = await fetch(`${API_BASE_URL}/users/${username}/score`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ score }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to update score');
        }

        return response.json();
    },

    // Get leaderboard
    async getLeaderboard(limit = 10) {
        const response = await fetch(`${API_BASE_URL}/leaderboard?limit=${limit}`);

        if (!response.ok) {
            throw new Error('Failed to fetch leaderboard');
        }

        return response.json();
    },
};
