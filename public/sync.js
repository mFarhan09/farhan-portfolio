// sync.js - Complete Portfolio Synchronization Script with Project Detail Links
// Syncs ALL sections from data.json to index.html

class PortfolioSync {
    constructor() {
        this.data = null;
        this.init();
    }

    async init() {
        // Try to load from API first (if server is running)
        try {
            const response = await fetch('/api/data');
            if (response.ok) {
                this.data = await response.json();
                console.log('✓ Data loaded from server API');
            } else {
                throw new Error('API not available');
            }
        } catch (error) {
            console.warn('Could not load from API, trying data.json...', error);
            // Fallback to data.json
            try {
                const response = await fetch('data.json');
                if (response.ok) {
                    this.data = await response.json();
                    console.log('✓ Data loaded from data.json');
                } else {
                    throw new Error('Failed to load data.json');
                }
            } catch (err) {
                console.error('Failed to load data:', err);
                // Last fallback to localStorage
                const savedData = localStorage.getItem('portfolioData');
                if (savedData) {
                    this.data = JSON.parse(savedData);
                    console.log('✓ Data loaded from localStorage (fallback)');
                }
            }
        }
        
        if (this.data) {
            this.syncAll();
        }
    }

    // Utility: Escape HTML
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 1. Sync Hero Section
    syncHero() {
        if (!this.data?.hero) return;

        const heroTitle = document.querySelector('.hero-title');
        const heroTagline = document.querySelector('.hero-tagline');
        const heroDescription = document.querySelector('.hero-description');
        const profileImage = document.querySelector('.profile-image');

        if (heroTitle) heroTitle.textContent = this.data.hero.name;
        if (heroTagline) heroTagline.textContent = this.data.hero.tagline;
        if (heroDescription) heroDescription.textContent = this.data.hero.description;
        
        // Update profile image if exists
        if (profileImage && this.data.hero.profileImage) {
            profileImage.src = this.data.hero.profileImage;
        }

        // Update nav logo
        const navLogo = document.querySelector('.nav-logo a');
        if (navLogo) navLogo.textContent = this.data.hero.name;

        // Update footer
        const footerText = document.querySelector('.footer p');
        if (footerText && this.data.hero.name) {
            footerText.innerHTML = `&copy; 2024 ${this.escapeHtml(this.data.hero.name)}. Built with passion for clean code and great design.`;
        }

        console.log('✓ Hero section synced');
    }

    // 2. Sync Education Section
    syncEducation() {
        if (!this.data?.education || !Array.isArray(this.data.education)) return;

        const educationGrid = document.querySelector('.education-grid');
        if (!educationGrid) return;

        educationGrid.innerHTML = this.data.education.map(edu => `
            <div class="education-card">
                <div class="education-header">
                    <div class="education-date">${this.escapeHtml(edu.dateRange)}</div>
                    <div class="education-status">${this.escapeHtml(edu.status)}</div>
                </div>
                <h3>${this.escapeHtml(edu.degree)}</h3>
                <h4>${this.escapeHtml(edu.institution)}</h4>
                <p>${this.escapeHtml(edu.description)}</p>
                <div class="education-highlights">
                    ${edu.highlights.map(h => `<span class="highlight-tag">${this.escapeHtml(h)}</span>`).join('')}
                </div>
            </div>
        `).join('');

        console.log('✓ Education section synced');
    }

    // 3. Sync Resume Section
    syncResume() {
        if (!this.data?.resume) return;

        // Update resume download link
        const resumeLink = document.querySelector('a[href*="resume.pdf"]');
        if (resumeLink && this.data.resume.file) {
            resumeLink.href = this.data.resume.file;
            resumeLink.download = this.data.resume.fileName || 'resume.pdf';
        }

        // Update last updated date
        const resumeNote = document.querySelector('.resume-note');
        if (resumeNote && this.data.resume.lastUpdated) {
            resumeNote.textContent = `PDF • Last updated: ${this.data.resume.lastUpdated}`;
        }

        console.log('✓ Resume section synced');
    }

    // 4. Sync Projects Section - WITH CLICKABLE LINKS TO DETAIL PAGE
    syncProjects() {
        if (!this.data?.projects || !Array.isArray(this.data.projects)) return;

        const projectsGrid = document.querySelector('.projects-grid');
        if (!projectsGrid) return;

        projectsGrid.innerHTML = this.data.projects.map(proj => `
            <div class="project-card" onclick="window.location.href='project-detail.html?id=${proj.id}';" style="cursor: pointer; transition: all 0.3s ease;">
                <div class="project-header">
                    <h3>${this.escapeHtml(proj.title)}</h3>
                    <a href="${this.escapeHtml(proj.link)}" target="_blank" class="project-link" onclick="event.stopPropagation();">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9 19C4 19 4 15 4 15S4 11 9 11C14 11 20 15 20 20H9Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M9 19C10.5 19 12 17.5 12 16V12C12 10.5 10.5 9 9 9S6 10.5 6 12V16C6 17.5 7.5 19 9 19Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </a>
                </div>
                <p class="project-description">${this.escapeHtml(proj.description)}</p>
                <div class="project-tech">
                    ${proj.technologies.map(tech => `<span class="tech-tag">${this.escapeHtml(tech)}</span>`).join('')}
                </div>
            </div>
        `).join('');

        // Add hover effect styling
        const style = document.createElement('style');
        style.textContent = `
            .project-card[onclick]:hover {
                transform: translateY(-12px) scale(1.03);
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
                border-color: var(--accent-primary);
            }
        `;
        if (!document.getElementById('project-hover-style')) {
            style.id = 'project-hover-style';
            document.head.appendChild(style);
        }

        console.log('✓ Projects section synced with detail page links');
    }

    // 5. Sync GitHub Repositories Section
    syncRepositories() {
        if (!this.data?.repositories || !Array.isArray(this.data.repositories)) return;

        const repositoriesGrid = document.querySelector('.repositories-grid');
        if (!repositoriesGrid) return;

        repositoriesGrid.innerHTML = this.data.repositories.map(repo => `
            <div class="repo-card">
                <div class="repo-header">
                    <h3><a href="${this.escapeHtml(repo.link)}" target="_blank">${this.escapeHtml(repo.name)}</a></h3>
                    <div class="repo-stats">
                        <span class="repo-stars">⭐ ${this.escapeHtml(repo.stars.toString())}</span>
                        <span class="repo-forks">🍴 ${this.escapeHtml(repo.forks.toString())}</span>
                    </div>
                </div>
                <p>${this.escapeHtml(repo.description)}</p>
                <div class="repo-footer">
                    <span class="repo-language">${this.escapeHtml(repo.language)}</span>
                    <span class="repo-updated">${this.escapeHtml(repo.updated)}</span>
                </div>
            </div>
        `).join('');

        // Update "View All Repositories" button
        const viewAllButton = document.querySelector('.repositories-footer a[href*="github.com"]');
        if (viewAllButton && this.data.contact?.github) {
            viewAllButton.href = `https://github.com/${this.data.contact.github}`;
        }

        console.log('✓ Repositories section synced');
    }

    // 6. Sync Interests Section
    syncInterests() {
        if (!this.data?.interests) return;

        // Update intro
        const interestsIntro = document.querySelector('.interests-intro');
        if (interestsIntro && this.data.interests.intro) {
            interestsIntro.textContent = this.data.interests.intro;
        }

        // Update interest cards
        const interestsGrid = document.querySelector('.interests-grid');
        if (interestsGrid && Array.isArray(this.data.interests.items)) {
            interestsGrid.innerHTML = this.data.interests.items.map(interest => `
                <div class="interest-card">
                    <div class="interest-icon">
                        <span style="font-size: 2rem;">${this.escapeHtml(interest.icon)}</span>
                    </div>
                    <h3>${this.escapeHtml(interest.title)}</h3>
                    <p>${this.escapeHtml(interest.description)}</p>
                    <a href="${this.escapeHtml(interest.linkUrl)}" target="_blank" class="interest-link">${this.escapeHtml(interest.linkText)}</a>
                </div>
            `).join('');
        }

        console.log('✓ Interests section synced');
    }

    // 7. Sync Goals Section
    syncGoals() {
        if (!this.data?.goals || !Array.isArray(this.data.goals)) return;

        const goalsText = document.querySelector('.goals-text');
        if (!goalsText) return;

        goalsText.innerHTML = this.data.goals.map(goal => `
            <div class="goal-item">
                <h3>${this.escapeHtml(goal.title)}</h3>
                <p>${this.escapeHtml(goal.description)}</p>
            </div>
        `).join('');

        console.log('✓ Goals section synced');
    }

    // 8. Sync Contact Section
    syncContact() {
        if (!this.data?.contact) return;

        // Update contact intro
        const contactIntro = document.querySelector('.contact-intro');
        if (contactIntro && this.data.contact.intro) {
            contactIntro.textContent = this.data.contact.intro;
        }

        // Update email
        const emailLink = document.querySelector('.contact-link[href^="mailto:"]');
        if (emailLink) {
            emailLink.href = `mailto:${this.data.contact.email}`;
            const emailValue = emailLink.querySelector('.contact-value');
            if (emailValue) emailValue.textContent = this.data.contact.email;
        }

        // Update GitHub
        const githubContactLink = document.querySelector('.contact-links a[href*="github.com"]');
        if (githubContactLink) {
            githubContactLink.href = `https://github.com/${this.data.contact.github}`;
            const githubValue = githubContactLink.querySelector('.contact-value');
            if (githubValue) githubValue.textContent = `@${this.data.contact.github}`;
        }

        // Update all GitHub links across the site
        document.querySelectorAll('a[href*="github.com/yourusername"]').forEach(link => {
            link.href = link.href.replace('yourusername', this.data.contact.github);
        });

        // Update LinkedIn
        const linkedinLink = document.querySelector('.contact-links a[href*="linkedin.com"]');
        if (linkedinLink) {
            linkedinLink.href = `https://linkedin.com/in/${this.data.contact.linkedin}`;
            const linkedinValue = linkedinLink.querySelector('.contact-value');
            if (linkedinValue) linkedinValue.textContent = `@${this.data.contact.linkedin}`;
        }

        // Update all LinkedIn links
        document.querySelectorAll('a[href*="linkedin.com/in/yourusername"]').forEach(link => {
            link.href = link.href.replace('yourusername', this.data.contact.linkedin);
        });

        // Update Twitter if exists
        if (this.data.contact.twitter) {
            document.querySelectorAll('a[href*="twitter.com"]').forEach(link => {
                link.href = `https://twitter.com/${this.data.contact.twitter}`;
            });
        }

        // Update Medium if exists
        if (this.data.contact.medium) {
            document.querySelectorAll('a[href*="medium.com"]').forEach(link => {
                link.href = `https://medium.com/@${this.data.contact.medium}`;
            });
        }

        // Update Instagram if exists
        if (this.data.contact.instagram) {
            document.querySelectorAll('a[href*="instagram.com"]').forEach(link => {
                link.href = `https://instagram.com/${this.data.contact.instagram}`;
            });
        }

        console.log('✓ Contact section synced');
    }

    // Sync all sections
    syncAll() {
        console.log('🔄 Starting complete portfolio sync...');
        this.syncHero();
        this.syncEducation();
        this.syncResume();
        this.syncProjects();
        this.syncRepositories();
        this.syncInterests();
        this.syncGoals();
        this.syncContact();
        console.log('✅ Portfolio sync completed!');
        
        // Re-initialize animations for newly added elements
        if (window.initScrollAnimations) {
            window.initScrollAnimations();
        }
    }

    // Manual sync method
    static manualSync() {
        const sync = new PortfolioSync();
        return sync;
    }
}

// Auto-sync on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new PortfolioSync();
    });
} else {
    new PortfolioSync();
}

// Make available globally
window.PortfolioSync = PortfolioSync;

// Listen for storage changes (cross-tab sync)
window.addEventListener('storage', (e) => {
    if (e.key === 'portfolioData' && e.newValue) {
        console.log('📡 Portfolio data updated in another tab, re-syncing...');
        new PortfolioSync();
    }
});