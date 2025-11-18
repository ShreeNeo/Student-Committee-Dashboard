# Contributing to Action Dashboard

Thank you for your interest in contributing to Action Dashboard! This document provides guidelines and instructions for contributing.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/your-repo/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Your environment (OS, Node version, browser)

### Suggesting Features

1. Check existing issues for similar suggestions
2. Create a new issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Possible implementation approach

### Pull Requests

1. Fork the repository
2. Create a new branch: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Test thoroughly
5. Commit with clear messages: `git commit -m "Add feature: description"`
6. Push to your fork: `git push origin feature/your-feature-name`
7. Open a Pull Request

### Code Style

- Use consistent formatting (2 spaces for indentation)
- Follow existing code patterns
- Add comments for complex logic
- Use meaningful variable and function names
- Keep functions small and focused

### Testing

Before submitting a PR:
- [ ] Test all modified features
- [ ] Check both frontend and backend
- [ ] Test on different screen sizes
- [ ] Verify database migrations work
- [ ] Check for console errors

### Commit Messages

Use clear, descriptive commit messages:

```
Add feature: user authentication
Fix: dashboard pagination bug
Update: improve column mapping UI
Docs: add API documentation
```

## Development Setup

1. Clone the repository
2. Run `npm run setup` or `./setup.sh`
3. Start development servers
4. Make changes
5. Test changes

## Project Structure

```
backend/
  controllers/  - Request handlers
  models/       - Database models
  routes/       - API routes

frontend/
  components/   - Reusable components
  pages/        - Page components
  utils/        - Utilities and helpers
```

## Areas for Contribution

### High Priority
- [ ] Add user authentication
- [ ] Improve mobile responsiveness
- [ ] Add more validation options
- [ ] Enhance search and filtering

### Medium Priority
- [ ] Add charts and visualizations
- [ ] Implement advanced permissions
- [ ] Add export to Excel
- [ ] Create more templates

### Low Priority
- [ ] Dark mode
- [ ] Keyboard shortcuts
- [ ] Accessibility improvements
- [ ] Internationalization (i18n)

## Questions?

Feel free to:
- Open an issue for discussion
- Comment on existing issues
- Join community discussions

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Focus on what's best for the project

Thank you for contributing! 🎉
