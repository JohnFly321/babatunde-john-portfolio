// 1. Navigation & Section Switching
const navItems = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const navbar = document.querySelector('.navbar');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

function closeMenu() {
    navLinks.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
}

menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    navLinks.classList.toggle('is-open', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
});

function navigateTo(targetId) {
    navItems.forEach(item => {
        item.classList.remove('active');
        if(item.dataset.target === targetId || (item.dataset.target === 'work' && targetId === 'webdev')) item.classList.add('active');
    });
    sections.forEach(section => {
        section.classList.toggle('active', section.id === targetId);
        if(section.id === targetId) {
            section.style.display = 'block';
            if (window.gsap) {
                window.gsap.fromTo(section, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" });
            }
        } else {
            section.style.display = 'none';
        }
    });
    closeMenu();
}

navItems.forEach(item => { item.addEventListener('click', () => { navigateTo(item.dataset.target); }); });
document.querySelectorAll('.section [data-target], .logo[data-target]').forEach((button) => { button.addEventListener('click', () => navigateTo(button.dataset.target)); });

const featuredPreview = document.getElementById('featured-preview');
const featuredImage = featuredPreview?.querySelector('.preview-art img');
const featuredLabel = featuredPreview?.querySelector('.preview-image-label');
const featuredCaption = featuredPreview?.querySelector('.preview-caption');
const featuredTitle = featuredPreview?.querySelector('.preview-caption h2');
const featuredDescription = featuredPreview?.querySelector('.preview-caption p');
const featuredOpen = featuredPreview?.querySelector('.preview-open');
const featuredDots = featuredPreview?.querySelector('.preview-dots');
const featuredRotation = featuredPreview?.querySelector('.preview-rotation');
const featuredIndex = featuredPreview?.querySelector('.preview-index');

const featuredSlides = [
    { type: 'web', id: 'fieldrelay', title: 'FieldRelay', description: 'Web platform & mobile PWA', label: 'FIELDRELAY / MARKETPLACE', image: 'assets/web/fieldrelay-cover.png', index: 'FLY / 01' },
    { type: 'design', id: 'dara-food', title: 'Dara Food', description: 'Logo & brand identity', label: 'DARA FOOD / BRAND IDENTITY', image: 'assets/design/optimized/logos/dara-food.webp', index: 'FLY / 02' },
    { type: 'web', id: 'flywears', title: 'FlyWears', description: 'E-commerce marketplace', label: 'FLYWEARS / FASHION MARKETPLACE', image: 'assets/web/flywears-cover.png', index: 'FLY / 03' },
    { type: 'design', id: 'bukky-hair', title: 'Bukky Hair', description: 'Promotional graphic design', label: 'BUKKY HAIR / PROMOTIONAL DESIGN', image: 'assets/design/optimized/beauty-lifestyle/bukky-hair.webp', index: 'FLY / 04' },
    { type: 'web', id: 'skillbridge', title: 'SkillBridge', description: 'Recruitment platform', label: 'SKILLBRIDGE / RECRUITMENT PLATFORM', image: 'assets/web/skillbridge-cover.png', index: 'FLY / 05' },
    { type: 'design', id: 'nexora', title: 'Nexora', description: 'Logo & visual identity', label: 'NEXORA / TECHNOLOGY BRAND', image: 'assets/design/optimized/logos/nexora.webp', index: 'FLY / 06' }
];

let featuredSlideIndex = 0;
let featuredTimer = null;
let featuredTransitionTimer = null;
let featuredHovered = false;
let featuredFocused = false;
let featuredRotationPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function showFeaturedSlide(index, animate = true) {
    if (!featuredPreview || !featuredSlides[index]) return;
    window.clearTimeout(featuredTransitionTimer);
    featuredSlideIndex = (index + featuredSlides.length) % featuredSlides.length;
    const slide = featuredSlides[featuredSlideIndex];
    const update = () => {
        featuredImage.src = slide.image;
        featuredImage.alt = `${slide.title} featured preview`;
        featuredLabel.textContent = slide.label;
        featuredTitle.textContent = slide.title;
        featuredDescription.textContent = slide.description;
        featuredIndex.textContent = slide.index;
        featuredOpen.dataset.projectId = slide.id;
        featuredOpen.dataset.featuredType = slide.type;
        featuredOpen.setAttribute('aria-label', slide.type === 'web' ? `Open ${slide.title} case study` : `View ${slide.title} design`);
        featuredDots.querySelectorAll('.preview-dot').forEach((dot, dotIndex) => {
            const active = dotIndex === featuredSlideIndex;
            dot.classList.toggle('active', active);
            dot.setAttribute('aria-selected', String(active));
            dot.tabIndex = active ? 0 : -1;
        });
        featuredPreview.dataset.featuredType = slide.type;
        featuredPreview.querySelector('.preview-art').classList.remove('is-changing');
        featuredCaption.classList.remove('is-changing');
    };
    if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        featuredPreview.querySelector('.preview-art').classList.add('is-changing');
        featuredCaption.classList.add('is-changing');
        featuredTransitionTimer = window.setTimeout(update, 260);
    } else {
        update();
    }
}

if (featuredPreview) {
    featuredSlides.forEach((slide, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'preview-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Show ${slide.title}`);
        dot.tabIndex = index === 0 ? 0 : -1;
        dot.addEventListener('click', () => {
            showFeaturedSlide(index);
            restartFeaturedTimer();
        });
        featuredDots.append(dot);
    });
    featuredDots.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const nextIndex = (featuredSlideIndex + direction + featuredSlides.length) % featuredSlides.length;
        showFeaturedSlide(nextIndex);
        featuredDots.querySelectorAll('.preview-dot')[nextIndex].focus();
        restartFeaturedTimer();
    });
    featuredOpen.addEventListener('click', () => {
        if (featuredOpen.dataset.featuredType === 'design') {
            window.openDesignProject?.(featuredOpen.dataset.projectId);
            return;
        }
        openCaseStudy(featuredOpen.dataset.projectId);
    });

    function restartFeaturedTimer() {
        window.clearInterval(featuredTimer);
        featuredRotation.textContent = featuredRotationPaused ? 'Play' : 'Pause';
        featuredRotation.setAttribute('aria-pressed', String(featuredRotationPaused));
        featuredRotation.setAttribute('aria-label', `${featuredRotationPaused ? 'Play' : 'Pause'} featured work rotation`);
        if (featuredRotationPaused || document.hidden || featuredHovered || featuredFocused) return;
        featuredTimer = window.setInterval(() => showFeaturedSlide(featuredSlideIndex + 1), 4200);
    }
    featuredRotation.addEventListener('click', () => {
        featuredRotationPaused = !featuredRotationPaused;
        restartFeaturedTimer();
    });
    featuredPreview.addEventListener('mouseenter', () => { featuredHovered = true; window.clearInterval(featuredTimer); });
    featuredPreview.addEventListener('mouseleave', () => { featuredHovered = false; restartFeaturedTimer(); });
    featuredPreview.addEventListener('focusin', () => { featuredFocused = true; window.clearInterval(featuredTimer); });
    featuredPreview.addEventListener('focusout', () => {
        window.setTimeout(() => {
            featuredFocused = featuredPreview.contains(document.activeElement);
            restartFeaturedTimer();
        }, 0);
    });
    document.addEventListener('visibilitychange', restartFeaturedTimer);
    showFeaturedSlide(0, false);
    restartFeaturedTimer();
}

if (window.matchMedia('(pointer: fine)').matches) {
    featuredPreview.addEventListener('pointermove', (event) => {
        const bounds = featuredPreview.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        const rotateY = (x - 0.5) * 8;
        const rotateX = (0.5 - y) * 7;
        featuredPreview.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    featuredPreview.addEventListener('pointerleave', () => { featuredPreview.style.transform = ''; });
}

document.addEventListener('click', (event) => { if (!navbar.contains(event.target)) closeMenu(); });
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        if (designModal && designModal.open) { designModal.close(); }
        else if (caseModal && caseModal.open) { caseModal.close(); }
        else { closeMenu(); }
    }
});

// 3. Web Projects & Case Studies
const projects = [
    {
        id: 'fieldrelay', type: 'web', title: 'FieldRelay',
        description: 'A marketplace connecting farmers and suppliers with buyers for local produce, farm equipment, and services, with direct communication between users.',
        category: 'Web Development', badge: 'Web App & Mobile PWA', image: 'assets/web/fieldrelay-cover.png',
        screenshots: [
            { src: 'assets/web/fieldrelay-home.png', label: 'Mobile home', alt: 'FieldRelay mobile home page' },
            { src: 'assets/web/fieldrelay-marketplace.png', label: 'Marketplace filters', alt: 'Marketplace search and filter controls' },
            { src: 'assets/web/fieldrelay-crop-listings-mobile.png', label: 'Crop listings', alt: 'Mobile marketplace filtered to crop and produce listings' },
            { src: 'assets/web/fieldrelay-equipment-listings-mobile.png', label: 'Equipment listings', alt: 'Mobile marketplace filtered to agricultural equipment listings' },
            { src: 'assets/web/fieldrelay-listings.png', label: 'Listings', alt: 'Marketplace listings displayed on mobile' },
            { src: 'assets/web/fieldrelay-add-listing.png', label: 'Add a listing', alt: 'Seller listing form on mobile' },
            { src: 'assets/web/fieldrelay-chat.png', label: 'Chat & deal status', alt: 'Buyer and seller chat with deal-status controls' },
            { src: 'assets/web/fieldrelay-quality-guide-mobile.png', label: 'Quality guide', alt: 'Mobile guide to agricultural produce grades and quality details' }
        ],
        techStack: ['PHP', 'MySQL / MariaDB', 'HTML', 'CSS', 'JavaScript', 'Bootstrap 5', 'PWA'],
        repositoryUrl: 'https://github.com/JohnFly321/farm-solution', liveDemoUrl: '',
        caseStudy: {
            problem: 'Farmers and suppliers need a way to reach buyers looking for local produce, farm equipment, and services.',
            approach: 'Built with PHP, MySQL / MariaDB, HTML, CSS, JavaScript, and Bootstrap 5. Progressive Web App features include a service worker for offline support.',
            outcome: 'Users can browse and filter listings, view farmer listings and profiles, message directly, and track deal status. The platform also includes an admin area, market information, and a quality guide. Payments are not integrated; listed prices are not verified transactions.'
        }
    },
    {
        id: 'flywears', type: 'web', title: 'FlyWears',
        description: 'A premium fashion marketplace for discovering bags, clothing, shoes, and accessories from independent sellers.',
        category: 'Web Development', badge: 'E-commerce Marketplace', image: 'assets/web/flywears-cover.png',
        screenshots: [
            { src: 'assets/web/flywears-home-mobile.png', label: 'Mobile storefront', alt: 'FlyWears mobile home page with fashion marketplace introduction and shopping links' },
            { src: 'assets/web/flywears-category-products-mobile.png', label: 'Mobile category browsing', alt: 'FlyWears mobile storefront with the Bags category selected and filtered products' },
            { src: 'assets/web/flywears-product-detail-mobile.png', label: 'Mobile product details', alt: 'FlyWears mobile product page with gallery, seller, category, and price' },
            { src: 'assets/web/flywears-storefront.png', label: 'Storefront overview', alt: 'FlyWears fashion marketplace storefront hero' },
            { src: 'assets/web/flywears-products.png', label: 'Featured product', alt: 'FlyWears product card with seller, price, and add button' }
        ],
        techStack: ['Next.js', 'React', 'TypeScript', 'Prisma', 'MongoDB', 'Clerk', 'Paystack', 'UploadThing', 'Tailwind CSS'],
        repositoryUrl: 'https://github.com/JohnFly321/flywears', liveDemoUrl: 'https://flywears.vercel.app/',
        caseStudy: {
            problem: 'Many fashion shoppers struggle to discover unique clothing, bags, shoes, and accessories from independent sellers across multiple sources.',
            approach: 'Built as a full-stack Next.js marketplace using React, TypeScript, Prisma with MongoDB, Clerk authentication, Paystack payments, UploadThing, and Tailwind CSS.',
            outcome: 'The public storefront includes category filters for clothing, bags, shoes, and accessories, featured products, seller information, and responsive shopping pages.'
        }
    },
    {
        id: 'complaints-feedback-portal', type: 'web', title: 'Complaints & Feedback Portal',
        description: 'A campus support portal for students and staff to submit concerns, track ticket status, and keep responses connected to each request.',
        category: 'Web Development', badge: 'Campus Support Platform', image: 'assets/web/complaints-portal-cover.png',
        screenshots: [
            { src: 'assets/web/complaints-portal-home-mobile.png', label: 'Mobile home', alt: 'Complaints and Feedback Portal public home page at 390 by 844' },
            { src: 'assets/web/complaints-portal-dashboard-mobile.png', label: 'Student dashboard', alt: 'Student dashboard with built-in demonstration tickets and status filters' },
            { src: 'assets/web/complaints-portal-new-complaint-mobile.png', label: 'New complaint', alt: 'Complaint form filled with fictional portfolio demonstration details' },
            { src: 'assets/web/complaints-portal-confirmation-mobile.png', label: 'Submission confirmation', alt: 'Confirmation screen showing a generated ticket ID for a demo complaint' },
            { src: 'assets/web/complaints-portal-ticket-tracking-mobile.png', label: 'Ticket tracking', alt: 'Ticket lookup result with status and a fictional activity update' },
            { src: 'assets/web/complaints-portal-timeline-mobile.png', label: 'Activity timeline', alt: 'Sample ticket details with status and activity timeline' },
            { src: 'assets/web/complaints-portal-admin-dashboard-mobile.png', label: 'Admin dashboard', alt: 'Admin dashboard with real ticket details and metrics redacted' },
            { src: 'assets/web/complaints-portal-admin-queue-mobile.png', label: 'Admin ticket queue', alt: 'Pending queue containing a fictional portfolio demo ticket' },
            { src: 'assets/web/complaints-portal-admin-detail-mobile.png', label: 'Admin ticket management', alt: 'Admin view of a fictional ticket with status and reply controls' },
            { src: 'assets/web/complaints-portal-admin-activity-mobile.png', label: 'Admin activity log', alt: 'Fictional ticket activity showing an admin status update and reply' }
        ],
        techStack: ['PHP', 'MySQL', 'Bootstrap 5', 'HTML', 'CSS', 'JavaScript'],
        repositoryUrl: 'https://github.com/JohnFly321/complaints_portal', liveDemoUrl: '',
        caseStudy: {
            problem: 'Students and staff need a clear way to report campus concerns and follow their status and responses without losing the request history.',
            approach: 'The application uses PHP and MySQL with Bootstrap 5, HTML, CSS, and JavaScript. Students can submit categorized complaints, set priority, attach optional evidence, and follow ticket timelines. Staff and admins can filter and manage tickets, update statuses, post replies, and review reports grouped by category and status.',
            outcome: 'The portal connects student submissions with staff/admin follow-up through ticket statuses, replies, and reporting views. Portfolio screenshots use built-in sample or fictional demonstration records, not real student complaints.'
        }
    },
    {
        id: 'skillbridge', type: 'web', title: 'SkillBridge',
        description: 'A recruitment platform connecting job seekers and employers, with skill-based recommendations, job applications, and hiring tools in one place.',
        category: 'Web Development', badge: 'Recruitment Platform', image: 'assets/web/skillbridge-cover.png',
        screenshots: [
            { src: 'assets/web/skillbridge-home-mobile.png', label: 'Public homepage', alt: 'SkillBridge homepage and job search at a mobile viewport' },
            { src: 'assets/web/skillbridge-candidate-dashboard-mobile.png', label: 'Candidate dashboard', alt: 'Candidate dashboard with profile summary and job-search actions' },
            { src: 'assets/web/skillbridge-candidate-profile-mobile.png', label: 'Candidate profile', alt: 'Candidate professional profile and account details on mobile' },
            { src: 'assets/web/skillbridge-candidate-browse-jobs-mobile.png', label: 'Find jobs', alt: 'Mobile job search filters for role, location, career field, and employment type' },
            { src: 'assets/web/skillbridge-candidate-browse-results-mobile.png', label: 'Job results', alt: 'Mobile job listing with employer, role details, and application action' },
            { src: 'assets/web/skillbridge-candidate-recommendations-mobile.png', label: 'Skill-based recommendations', alt: 'Job recommendation with match score and matching skills' },
            { src: 'assets/web/skillbridge-candidate-application-form-mobile.png', label: 'Apply for a role', alt: 'Candidate view of a job listing and application form on mobile' },
            { src: 'assets/web/skillbridge-candidate-skills-mobile.png', label: 'Candidate skills', alt: 'Candidate skill profile with proficiency and years of experience' },
            { src: 'assets/web/skillbridge-candidate-applications-mobile.png', label: 'Application tracking', alt: 'Candidate view of submitted job applications and their statuses' },
            { src: 'assets/web/skillbridge-candidate-notifications-mobile.png', label: 'Candidate notifications', alt: 'Candidate notification history for application updates' },
            { src: 'assets/web/skillbridge-employer-dashboard-mobile.png', label: 'Employer dashboard', alt: 'Employer dashboard with job posting and listing actions' },
            { src: 'assets/web/skillbridge-employer-profile-mobile.png', label: 'Company profile', alt: 'Employer company profile and organization details on mobile' },
            { src: 'assets/web/skillbridge-employer-job-listings-mobile.png', label: 'Manage job listings', alt: 'Employer job listings with status and applicant counts' },
            { src: 'assets/web/skillbridge-employer-post-job-mobile.png', label: 'Post a job', alt: 'Employer job creation form displayed on mobile' },
            { src: 'assets/web/skillbridge-employer-applications-mobile.png', label: 'Applicant review', alt: 'Employer applicant match, cover letter, and application status review' },
            { src: 'assets/web/skillbridge-employer-notifications-mobile.png', label: 'Employer notifications', alt: 'Employer notification history for candidate applications' }
        ],
        techStack: ['PHP 8', 'MySQL / MariaDB', 'Bootstrap 5', 'JavaScript', 'HTML', 'CSS'],
        repositoryUrl: 'https://github.com/JohnFly321/smart-job-portal', liveDemoUrl: '',
        caseStudy: {
            problem: 'Job seekers and employers need a clear way to move from finding suitable roles to managing applications. SkillBridge brings candidate profiles, job discovery, and employer hiring tasks into one recruitment platform.',
            approach: 'Built with PHP 8, MySQL / MariaDB, Bootstrap 5, HTML, CSS, and JavaScript. Candidates can maintain their profile and skills, search roles across industries, review skill-based recommendations, and track applications. Employers can manage company details, publish listings, review applicants, and update application statuses.',
            outcome: 'The platform supports the hiring workflow for both candidates and employers, with role-based dashboards, job management, notifications, profiles, and applicant status updates. The portfolio demonstrates the complete testing flow using fictional accounts and sample listings, with no real vacancies or applicant records.'
        }
    },
    {
        id: 'fish-growth-system', type: 'web', title: 'Fish Growth System',
        description: 'An aquaculture management system for tracking ponds, fish batches, feeding activity, growth trends, and feed requirements.',
        category: 'Web Development', badge: 'Aquaculture Management', image: 'assets/web/fish-growth-cover.png',
        screenshots: [
            { src: 'assets/web/fish-growth-employee-dashboard-mobile.png', label: 'Employee dashboard', alt: 'Employee dashboard summarizing active ponds, batches, fish stock, and feed inventory' },
            { src: 'assets/web/fish-growth-ponds-mobile.png', label: 'Pond management', alt: 'Mobile pond list with pond type, capacity, and operational details' },
            { src: 'assets/web/fish-growth-species-mobile.png', label: 'Species and feeding rates', alt: 'Mobile species list with scientific names and configured feeding parameters' },
            { src: 'assets/web/fish-growth-batches-mobile.png', label: 'Fish batch tracking', alt: 'Mobile production batch list with ponds, species, and cycle status' },
            { src: 'assets/web/fish-growth-feeding-logs-mobile.png', label: 'Feeding and mortality logs', alt: 'Feeding log summary showing recorded feed, mortality, and batch activity' },
            { src: 'assets/web/fish-growth-feed-calculator-mobile.png', label: 'Feed ration calculator', alt: 'Mobile feed calculator for an active batch and optional water temperature' },
            { src: 'assets/web/fish-growth-growth-report-mobile.png', label: 'Batch performance summary', alt: 'Selected batch report with feed conversion ratio, total feed, weight gain, and final biomass' },
            { src: 'assets/web/fish-growth-growth-charts-mobile.png', label: 'Growth and feed charts', alt: 'Growth chart comparing average fish weight and biomass with cumulative feed consumption' },
            { src: 'assets/web/fish-growth-admin-dashboard-mobile.png', label: 'Administrator dashboard', alt: 'Administrator view of farm operations and current stock indicators' },
            { src: 'assets/web/fish-growth-admin-users-mobile.png', label: 'User and role management', alt: 'Administrator user-management screen with contact email column omitted' }
        ],
        techStack: ['PHP', 'MySQL', 'Bootstrap 5', 'JavaScript', 'Chart.js'],
        repositoryUrl: 'https://github.com/JohnFly321/fish-growth-system', liveDemoUrl: '',
        caseStudy: {
            problem: 'Fish farm teams need a consistent way to track pond capacity, production batches, daily feeding, mortality, and growth without relying on disconnected records.',
            approach: 'Built with PHP, MySQL, Bootstrap 5, JavaScript, and Chart.js. Employees manage ponds, species, batches, and feeding logs, including feed quantities and water readings. The ration calculator estimates biomass from current stock and average weight, selects a species-specific growth-stage feeding rate, and can adjust it using water temperature. Administrators can manage user access and roles.',
            outcome: 'The system brings daily farm records and production analytics into one workspace. Reports show growth and biomass trends, feed consumption, mortality, and feed conversion ratio; calculated daily rations are split between morning and evening sessions. Portfolio screenshots use the application’s seeded fictional demo data, not live farm measurements.'
        }
    }
];

const webProjectGrid = document.getElementById('web-project-grid');
const caseModal = document.getElementById('case-study-modal');
const caseModalImage = document.getElementById('case-modal-image');
const caseModalGallery = document.getElementById('case-modal-gallery');
const caseModalPlaceholder = document.querySelector('.case-modal-preview .thumbnail-placeholder');
const caseModalScroll = document.querySelector('.case-modal-scroll');
const caseModalClose = document.querySelector('.case-modal-close');
let modalReturnFocus = null;

function createProjectThumbnail(project) {
    const thumbnail = document.createElement('div');
    thumbnail.className = 'project-thumbnail';
    const placeholder = document.createElement('span');
    placeholder.className = 'thumbnail-placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.textContent = 'Project preview coming soon';
    thumbnail.append(placeholder);
    if (project.image) {
        const image = document.createElement('img');
        image.src = project.image;
        image.alt = `${project.title} project preview`;
        image.loading = 'lazy';
        image.addEventListener('load', () => { placeholder.hidden = true; }, { once: true });
        image.addEventListener('error', () => { image.hidden = true; placeholder.hidden = false; }, { once: true });
        thumbnail.append(image);
        if (image.complete) {
            if (image.naturalWidth > 0) { placeholder.hidden = true; } else { image.hidden = true; }
        }
    }
    return thumbnail;
}

function createProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'card project-card';
    card.dataset.projectId = project.id;
    const mainButton = document.createElement('div');
    mainButton.className = 'project-card-main';
    mainButton.setAttribute('role', 'button');
    mainButton.tabIndex = 0;
    mainButton.setAttribute('aria-label', `View ${project.title} case study`);
    mainButton.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openCaseStudy(project.id); }
    });
    mainButton.append(createProjectThumbnail(project));
    const content = document.createElement('div');
    content.className = 'project-card-content';
    const title = document.createElement('h3');
    title.textContent = project.title;
    const description = document.createElement('p');
    description.textContent = project.description;
    content.append(title, description);
    if (project.badge) {
        const badge = document.createElement('span');
        badge.className = 'tag';
        badge.textContent = project.badge;
        content.append(badge);
    }
    const techStack = document.createElement('div');
    techStack.className = 'tech-stack';
    techStack.setAttribute('aria-label', 'Technology and tools');
    const tools = project.techStack.length ? project.techStack : ['[Add tech/tools]'];
    tools.forEach((tool) => {
        const pill = document.createElement('span');
        pill.className = 'tech-pill';
        pill.textContent = tool;
        techStack.append(pill);
    });
    content.append(techStack);
    mainButton.append(content);
    const actions = document.createElement('div');
    actions.className = 'project-card-actions';
    const caseStudyButton = document.createElement('button');
    caseStudyButton.className = 'project-action primary';
    caseStudyButton.type = 'button';
    caseStudyButton.textContent = 'View Case Study';
    actions.append(caseStudyButton);
    const projectLink = document.createElement('a');
    projectLink.className = 'project-action secondary';
    projectLink.href = project.repositoryUrl || '#';
    projectLink.textContent = 'GitHub';
    if (project.repositoryUrl) {
        projectLink.target = '_blank';
        projectLink.rel = 'noopener noreferrer';
    } else {
        projectLink.classList.add('is-disabled');
        projectLink.setAttribute('aria-disabled', 'true');
        projectLink.tabIndex = -1;
        projectLink.dataset.placeholderLink = '';
    }
    actions.append(projectLink);
    card.append(mainButton, actions);
    return card;
}

function renderProjectGrid(grid, items) {
    const cards = items.map(createProjectCard);
    grid.replaceChildren(...cards);
    if (window.gsap && cards.length) {
        window.gsap.from(cards, { opacity: 0, y: 14, duration: 0.35, stagger: 0.05, ease: 'power2.out' });
    }
}

function openCaseStudy(projectId) {
    const project = projects.find((item) => item.id === projectId);
    if (!project) { console.error(`No case study data found for project: ${projectId}`); return; }
    modalReturnFocus = document.activeElement;
    document.getElementById('case-modal-title').textContent = project.title;
    document.getElementById('case-modal-category').textContent = project.badge || project.category;
    document.getElementById('case-modal-summary').textContent = project.description;
    document.getElementById('case-modal-problem').textContent = project.caseStudy.problem;
    document.getElementById('case-modal-approach').textContent = project.caseStudy.approach;
    document.getElementById('case-modal-outcome').textContent = project.caseStudy.outcome;
    const screenshots = project.screenshots || [];
    const initialScreenshot = screenshots[0] || (project.image ? { src: project.image, label: 'Project preview', alt: `${project.title} project preview` } : null);
    caseModalImage.hidden = !initialScreenshot;
    caseModalPlaceholder.hidden = Boolean(initialScreenshot);
    if (initialScreenshot) {
        caseModalImage.alt = initialScreenshot.alt;
        caseModalImage.src = initialScreenshot.src;
    } else {
        caseModalImage.removeAttribute('src');
        caseModalImage.alt = '';
    }
    caseModalGallery.replaceChildren();
    screenshots.forEach((screenshot, index) => {
        const button = document.createElement('button');
        button.className = 'case-gallery-button';
        button.type = 'button';
        button.setAttribute('aria-pressed', String(index === 0));
        button.setAttribute('aria-label', `Show ${screenshot.label} screenshot`);
        const image = document.createElement('img');
        image.src = screenshot.src;
        image.alt = '';
        image.loading = 'lazy';
        image.addEventListener('error', () => { image.hidden = true; }, { once: true });
        const label = document.createElement('span');
        label.textContent = screenshot.label;
        button.append(image, label);
        button.addEventListener('click', () => {
            caseModalImage.hidden = false;
            caseModalPlaceholder.hidden = true;
            caseModalImage.alt = screenshot.alt;
            caseModalImage.src = screenshot.src;
            caseModalGallery.querySelectorAll('.case-gallery-button').forEach((galleryButton) => {
                galleryButton.setAttribute('aria-pressed', String(galleryButton === button));
            });
        });
        caseModalGallery.append(button);
    });
    const repositoryLink = document.getElementById('case-modal-repository');
    repositoryLink.href = project.repositoryUrl || '#';
    repositoryLink.classList.toggle('is-disabled', !project.repositoryUrl);
    repositoryLink.setAttribute('aria-disabled', String(!project.repositoryUrl));
    repositoryLink.tabIndex = project.repositoryUrl ? 0 : -1;
    if (project.repositoryUrl) {
        repositoryLink.target = '_blank';
        repositoryLink.rel = 'noopener noreferrer';
    } else {
        repositoryLink.removeAttribute('target');
        repositoryLink.removeAttribute('rel');
    }
    const demoLink = document.getElementById('case-modal-demo');
    demoLink.hidden = !project.liveDemoUrl;
    if (project.liveDemoUrl) {
        demoLink.href = project.liveDemoUrl;
        demoLink.target = '_blank';
        demoLink.rel = 'noopener noreferrer';
    } else {
        demoLink.href = '#';
        demoLink.removeAttribute('target');
        demoLink.removeAttribute('rel');
    }
    caseModal.showModal();
    document.body.classList.add('modal-open');
    caseModalClose.focus({ preventScroll: true });
    caseModalScroll.scrollTop = 0;
    if (window.gsap) {
        window.gsap.fromTo(document.querySelector('.case-modal-panel'), { opacity: 0, y: 16, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
    }
}

function handleProjectGridClick(event) {
    const card = event.target.closest('.project-card');
    if (!card) return;
    if (event.target.closest('[data-placeholder-link]')) { event.preventDefault(); return; }
    if (event.target.closest('a.project-action')) return;
    openCaseStudy(card.dataset.projectId);
}

webProjectGrid.addEventListener('click', handleProjectGridClick);
caseModalImage.addEventListener('error', () => { caseModalImage.hidden = true; caseModalPlaceholder.hidden = false; });
caseModalImage.addEventListener('load', () => { caseModalImage.hidden = false; caseModalPlaceholder.hidden = true; });
caseModalClose.addEventListener('click', () => caseModal.close());
caseModal.addEventListener('click', (event) => { if (event.target === caseModal) caseModal.close(); });
caseModal.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (modalReturnFocus instanceof HTMLElement) modalReturnFocus.focus();
});
document.getElementById('case-modal-repository').addEventListener('click', (event) => {
    if (event.currentTarget.getAttribute('aria-disabled') === 'true') event.preventDefault();
});

renderProjectGrid(webProjectGrid, projects.filter((project) => project.type === 'web'));

// 4. Graphic Design Gallery (Data-Driven)
const designFilters = document.getElementById('design-filters');
const designGrid = document.getElementById('design-project-grid');
const designModal = document.getElementById('design-modal');

if (designFilters && designGrid && designModal) {
    const designCategories = Array.isArray(window.FLY_DESIGN_CATEGORIES) ? window.FLY_DESIGN_CATEGORIES : [];
    const designProjects = Array.isArray(window.FLY_DESIGN_PROJECTS) ? window.FLY_DESIGN_PROJECTS : [];
    const categoryLabels = new Map(designCategories.map((category) => [category.id, category.label]));

    const designDetailRules = {
        'logos':            { description: true,  colours: true,  typography: true },
        'promotional':      { description: true,  colours: true,  typography: true },
        'campaigns':        { description: true,  colours: false, typography: false },
        'food':             { description: true,  colours: true,  typography: true },
        'beauty-lifestyle': { description: true,  colours: true,  typography: true },
        'others':           { description: true,  colours: false, typography: false }
    };

    const validDesignProjects = designProjects.filter((project) => {
        const isValid = project && project.id && project.title && project.image && categoryLabels.has(project.category);
        if (!isValid) console.warn('Skipping invalid design entry:', project);
        return isValid;
    });

    const designModalImage = document.getElementById('design-modal-image');
    const designModalClose = document.querySelector('.design-modal-close');
    const designModalScroll = document.querySelector('.design-modal-scroll');
    const designModalDescription = document.getElementById('design-modal-description');
    const designModalFallback = document.getElementById('design-modal-fallback');
    const designModalGallery = document.getElementById('design-modal-gallery');
    const designCaseStudy = document.getElementById('design-case-study');
    const designMetaColours = document.getElementById('design-meta-colours');
    const designPaletteList = document.getElementById('design-palette-list');
    const designMetaTypography = document.getElementById('design-meta-typography');
    const designTypographyList = document.getElementById('design-typography-list');
    const designAssetPath = (imagePath, size) => imagePath
        .replace(/^assets\/design\//, `assets/design/${size}/`)
        .replace(/\.(?:jpe?g|png)$/i, '.webp');
    let designReturnFocus = null;
    let activeDesignFilter = 'featured';

    designModalImage.addEventListener('error', () => {
        designModalImage.hidden = true;
        designModalFallback.hidden = false;
    });
    designModalImage.addEventListener('load', () => {
        designModalImage.hidden = false;
        designModalFallback.hidden = true;
    });

    function createDesignCard(project) {
        const card = document.createElement('article');
        card.className = 'design-card';
        const button = document.createElement('button');
        button.className = 'design-card-button';
        button.type = 'button';
        button.setAttribute('aria-label', `View ${project.title}`);
        button.addEventListener('click', () => openDesignDetail(project.id));
        const media = document.createElement('span');
        media.className = 'design-card-media';
        const fallback = document.createElement('span');
        fallback.className = 'design-media-fallback';
        fallback.textContent = 'Artwork unavailable';
        fallback.hidden = true;
        const image = document.createElement('img');
        image.src = designAssetPath(project.image, 'optimized');
        image.alt = project.alt || project.context || `${project.title} — ${categoryLabels.get(project.category)}`;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => { image.hidden = true; fallback.hidden = false; }, { once: true });
        media.append(image, fallback);
        const info = document.createElement('span');
        info.className = 'design-card-info';
        const category = document.createElement('span');
        category.className = 'design-card-category';
        category.textContent = project.featured
            ? `Featured · ${categoryLabels.get(project.category)}`
            : categoryLabels.get(project.category);
        const title = document.createElement('span');
        title.className = 'design-card-title';
        title.textContent = project.title;
        info.append(category, title);
        button.append(media, info);
        card.append(button);
        return card;
    }

    function renderDesignGrid() {
        const designPriority = ['logos', 'promotional', 'beauty-lifestyle', 'food', 'campaigns', 'others'];
        const items = activeDesignFilter === 'featured'
            ? validDesignProjects
                .filter((project) => project.featured)
                .sort((first, second) => (first.featuredOrder || 99) - (second.featuredOrder || 99))
            : activeDesignFilter === 'all'
                ? [...validDesignProjects].sort((first, second) => {
                    if (first.featured !== second.featured) return first.featured ? -1 : 1;
                    const categoryOrder = designPriority.indexOf(first.category) - designPriority.indexOf(second.category);
                    return categoryOrder || first.title.localeCompare(second.title);
                })
                : validDesignProjects.filter((project) => project.category === activeDesignFilter);
        if (!items.length) {
            const empty = document.createElement('p');
            empty.className = 'design-empty';
            empty.textContent = 'No designs are available in this category yet.';
            designGrid.replaceChildren(empty);
            return;
        }
        const cards = items.map(createDesignCard);
        designGrid.replaceChildren(...cards);
        if (window.gsap) {
            window.gsap.from(cards, { opacity: 0, y: 12, duration: 0.35, stagger: 0.04, ease: 'power2.out' });
        }
    }

    function renderDesignFilters() {
        const filters = [{ id: 'all', label: 'All Work' }, ...designCategories];
        const buttons = filters.map((filter) => {
            const button = document.createElement('button');
            button.className = 'filter-button';
            button.type = 'button';
            button.textContent = filter.label;
            button.dataset.filter = filter.id;
            button.setAttribute('aria-pressed', String(filter.id === activeDesignFilter));
            button.classList.toggle('active', filter.id === activeDesignFilter);
            button.addEventListener('click', () => {
                activeDesignFilter = filter.id;
                designFilters.querySelectorAll('.filter-button').forEach((filterButton) => {
                    const isActive = filterButton.dataset.filter === activeDesignFilter;
                    filterButton.classList.toggle('active', isActive);
                    filterButton.setAttribute('aria-pressed', String(isActive));
                });
                renderDesignGrid();
            });
            return button;
        });
        designFilters.replaceChildren(...buttons);
    }

    function renderPalette(colours) {
        designPaletteList.replaceChildren();
        colours.forEach((colour) => {
            const entry = typeof colour === 'string' ? { hex: colour } : colour;
            if (!entry || !entry.hex) return;
            const item = document.createElement('span');
            item.className = 'design-swatch';
            const chip = document.createElement('span');
            chip.className = 'design-swatch-chip';
            chip.style.background = entry.hex;
            chip.setAttribute('aria-hidden', 'true');
            const label = document.createElement('span');
            label.className = 'design-swatch-label';
            label.textContent = entry.name ? `${entry.name} · ${entry.hex}` : entry.hex;
            item.append(chip, label);
            designPaletteList.append(item);
        });
        return designPaletteList.children.length > 0;
    }

    function renderDesignCaseStudy(caseStudy) {
        const fields = [
            ['Project overview', 'overview'],
            ['Design objective', 'objective'],
            ['Creative direction', 'direction'],
            ['Design concept', 'concept'],
            ['Typography', 'typography'],
            ['Logo variations', 'variations'],
            ['Brand applications', 'applications'],
            ['Details to add', 'note']
        ];
        const sections = fields
            .filter(([, key]) => caseStudy && caseStudy[key])
            .map(([label, key]) => {
                const section = document.createElement('section');
                const heading = document.createElement('h3');
                const paragraph = document.createElement('p');
                heading.textContent = label;
                paragraph.textContent = caseStudy[key];
                section.append(heading, paragraph);
                return section;
            });
        designCaseStudy.replaceChildren(...sections);
        designCaseStudy.hidden = sections.length === 0;
    }

    function renderDesignGallery(project) {
        const artworks = Array.isArray(project.gallery) && project.gallery.length
            ? project.gallery
            : [{ image: project.image, title: project.title, alt: project.alt || project.context || project.title }];
        const showGallery = artworks.length > 1;
        designModalGallery.hidden = !showGallery;
        designModalGallery.replaceChildren();
        const showArtwork = (artwork) => {
            designModalImage.hidden = false;
            designModalFallback.hidden = true;
            designModalImage.alt = artwork.alt || artwork.title || project.title;
            designModalImage.src = artwork.image;
        };
        artworks.forEach((artwork, index) => {
            if (showGallery) {
                const button = document.createElement('button');
                button.className = 'design-gallery-button';
                button.type = 'button';
                button.textContent = artwork.title || `Artwork ${index + 1}`;
                button.setAttribute('aria-pressed', String(index === 0));
                button.addEventListener('click', () => {
                    showArtwork(artwork);
                    designModalGallery.querySelectorAll('.design-gallery-button').forEach((galleryButton) => {
                        galleryButton.setAttribute('aria-pressed', String(galleryButton === button));
                    });
                });
                designModalGallery.append(button);
            }
        });
        showArtwork(artworks[0]);
    }

    function openDesignDetail(projectId) {
        const project = validDesignProjects.find((item) => item.id === projectId);
        if (!project) return;
        const rules = designDetailRules[project.category] || { description: true, colours: true, typography: true };
        designReturnFocus = document.activeElement;
        renderDesignGallery(project);
        document.getElementById('design-modal-category').textContent = categoryLabels.get(project.category);
        document.getElementById('design-modal-title').textContent = project.title;
        const contextEl = document.getElementById('design-modal-context');
        const hasContext = Boolean(project.context);
        contextEl.hidden = !hasContext;
        if (hasContext) contextEl.textContent = project.context;

        const hasDescription = rules.description && Boolean(project.description);
        designModalDescription.hidden = !hasDescription;
        if (hasDescription) designModalDescription.textContent = project.description;
        renderDesignCaseStudy(project.caseStudy);
        const hasColours = rules.colours && Array.isArray(project.colours) && project.colours.length > 0;
        designMetaColours.hidden = hasColours ? !renderPalette(project.colours) : true;
        const typography = Array.isArray(project.typography) ? project.typography.filter(Boolean).join(' · ') : (project.typography || '');
        const hasTypography = rules.typography && Boolean(typography);
        designMetaTypography.hidden = !hasTypography;
        if (hasTypography) designTypographyList.textContent = typography;
        designModal.showModal();
        document.body.classList.add('modal-open');
        designModalClose.focus({ preventScroll: true });
        designModalScroll.scrollTop = 0;
        if (window.gsap) {
            window.gsap.fromTo(document.querySelector('.design-modal-panel'), { opacity: 0, y: 16, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
        }
    }

    window.openDesignProject = openDesignDetail;

    designModalClose.addEventListener('click', () => designModal.close());
    designModal.addEventListener('click', (event) => { if (event.target === designModal) designModal.close(); });
    designModal.addEventListener('close', () => {
        document.body.classList.remove('modal-open');
        if (designReturnFocus instanceof HTMLElement) designReturnFocus.focus();
    });

    renderDesignFilters();
    renderDesignGrid();
}

// 5. Micro-Parallax for Ambient Background
const ambientBg = document.querySelector('.ambient-background');
let bgTargetX = 0;
let bgTargetY = 0;
let bgCurrentX = 0;
let bgCurrentY = 0;

document.addEventListener('pointermove', (e) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    bgTargetX = ((e.clientX - centerX) / centerX) * -15;
    bgTargetY = ((e.clientY - centerY) / centerY) * -15;
});

function animateBackground() {
    bgCurrentX += (bgTargetX - bgCurrentX) * 0.05;
    bgCurrentY += (bgTargetY - bgCurrentY) * 0.05;
    if (ambientBg) {
        ambientBg.style.transform = `translate3d(${bgCurrentX}px, ${bgCurrentY}px, 0)`;
    }
    requestAnimationFrame(animateBackground);
}
if (window.matchMedia('(pointer: fine)').matches) animateBackground();