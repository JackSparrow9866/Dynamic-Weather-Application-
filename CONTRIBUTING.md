# Contributing to Dynamic Weather Application

Thank you for your interest in contributing to Dynamic Weather Application! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git

### Setup Development Environment

1. **Fork the repository**

   ```bash
   git clone https://github.com/Drona-Balasara/dynamic-weather-application.git
   cd dynamic-weather-application
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start development server**

   ```bash
   npm run dev
   ```

4. **Run tests**
   ```bash
   npm run test
   ```

## 📝 Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow the existing code style and formatting
- Use meaningful variable and function names
- Add comments for complex logic

### Component Guidelines

- Use functional components with hooks
- Implement proper TypeScript interfaces
- Use CSS Modules for styling
- Follow the existing component structure

### Testing

- Write tests for new features
- Ensure existing tests pass
- Aim for good test coverage
- Use React Testing Library for component tests

## 🔄 Pull Request Process

1. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**

   - Write clean, well-documented code
   - Add tests for new functionality
   - Update documentation if needed

3. **Test your changes**

   ```bash
   npm run test
   npm run lint
   npm run build
   ```

4. **Commit your changes**

   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

5. **Push to your fork**

   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request**
   - Provide a clear description of changes
   - Reference any related issues
   - Include screenshots if applicable

## 🐛 Bug Reports

When reporting bugs, please include:

- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Browser and OS information
- Screenshots or error messages

## 💡 Feature Requests

For feature requests, please:

- Check if the feature already exists
- Provide a clear use case
- Explain the expected behavior
- Consider the impact on existing functionality

## 📋 Commit Message Guidelines

Use conventional commit messages:

- `feat:` for new features
- `fix:` for bug fixes
- `docs:` for documentation changes
- `style:` for formatting changes
- `refactor:` for code refactoring
- `test:` for adding tests
- `chore:` for maintenance tasks

## 🏗️ Project Structure

```
src/
├── components/     # Reusable UI components
├── services/       # API and data services
├── styles/         # CSS modules and styles
├── utils/          # Helper functions
├── test/           # Test utilities
└── types/          # TypeScript type definitions
```

## 🤝 Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Follow the project's coding standards

## 📞 Getting Help

If you need help:

- Check existing issues and discussions
- Create a new issue with detailed information
- Join our community discussions

Thank you for contributing to Dynamic Weather Application! 🌍
