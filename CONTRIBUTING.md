# Contributing to Supply Chain Tracking Platform

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Node version, etc.)
   - Screenshots if applicable

### Suggesting Features

1. Check if the feature has been suggested
2. Create an issue describing:
   - The problem it solves
   - Proposed solution
   - Alternative solutions considered
   - Impact on existing functionality

### Pull Requests

1. **Fork the repository**

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the coding standards
   - Write/update tests
   - Update documentation

4. **Test your changes**
   ```bash
   # Test smart contracts
   cd contracts && npm test

   # Test backend
   cd backend && npm test
   ```

5. **Commit your changes**
   ```bash
   git commit -m "feat: add amazing feature"
   ```

   Follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation only
   - `style:` Code style changes
   - `refactor:` Code refactoring
   - `test:` Adding tests
   - `chore:` Maintenance tasks

6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create Pull Request**
   - Provide clear description
   - Reference related issues
   - Include screenshots for UI changes

## Development Setup

See [README.md](./README.md) for setup instructions.

## Coding Standards

### JavaScript/TypeScript

- Use ES6+ features
- Follow Airbnb style guide
- Use meaningful variable names
- Add comments for complex logic
- Keep functions small and focused

### Solidity

- Follow [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
- Use latest stable compiler version
- Add NatSpec comments
- Write comprehensive tests
- Consider gas optimization

### React/Next.js

- Use functional components
- Implement proper error handling
- Follow React Hooks best practices
- Optimize performance (useMemo, useCallback)

## Testing

- Write unit tests for new features
- Maintain test coverage above 80%
- Test edge cases
- Include integration tests

## Documentation

- Update README.md for major changes
- Add JSDoc/TypeScript comments
- Update API documentation
- Include examples

## Security

- Never commit sensitive data
- Report security issues privately
- Follow security best practices
- Review dependencies regularly

## Questions?

Feel free to ask questions by creating an issue labeled "question".

Thank you for contributing! 🎉
