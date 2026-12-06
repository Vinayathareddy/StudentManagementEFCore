module.exports = {
    testEnvironment: "jsdom",
    transform: {
        "^.+\\.[jt]sx?$": "babel-jest"
    },
    setupFilesAfterEnv: ["<rootDir>/setupTests.js"],
    moduleNameMapper: {
        "\\.(css|less|scss|sass)$": "<rootDir>/styleMock.js"
    },
    testMatch: ["**/?(*.)+(test).[jt]?(s)x"]
};
