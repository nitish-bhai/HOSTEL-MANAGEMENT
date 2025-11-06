// 1. Firebase Configuration and Initialization
const firebaseConfig = {
  apiKey: "AIzaSyCjKAZucx3jZrQYCNS_TXLSWZaG1MX0Ecw",
  authDomain: "hostel-management-758b5.firebaseapp.com",
  projectId: "hostel-management-758b5",
  storageBucket: "hostel-management-758b5.firebasestorage.app",
  messagingSenderId: "670444308288",
  appId: "1:670444308288:web:519b40204b05ba07ad9ca5"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get Firebase service references
const auth = firebase.auth();
const db = firebase.firestore();

// 2. DOM Elements
const authSection = document.getElementById('authSection');
const authTitle = document.getElementById('authTitle');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const adminLoginForm = document.getElementById('adminLoginForm');
const authError = document.getElementById('authError');

const showStudentLoginBtn = document.getElementById('showStudentLoginBtn');
const showAdminLoginBtn = document.getElementById('showAdminLoginBtn');
const showRegisterFormBtn = document.getElementById('showRegisterForm');
const showLoginFormBtn = document.getElementById('showLoginForm');

const studentDashboard = document.getElementById('studentDashboard');
const adminPanel = document.getElementById('adminPanel');

// Student Dashboard elements
const studentNameDisplay = document.getElementById('studentNameDisplay');
const studentLogoutBtn = document.getElementById('studentLogoutBtn');
const eligibleBlocksSpan = document.getElementById('eligibleBlocks');
const allotmentHostelSelect = document.getElementById('allotmentHostel');
const allotmentFloorSelect = document.getElementById('allotmentFloor');
const allotmentRoomSelect = document.getElementById('allotmentRoom');
const confirmName = document.getElementById('confirmName');
const confirmRollNo = document.getElementById('confirmRollNo');
const confirmYear = document.getElementById('confirmYear');
const confirmDepartment = document.getElementById('confirmDepartment');
const hostelAllotmentForm = document.getElementById('hostelAllotmentForm');
const allotmentMessage = document.getElementById('allotmentMessage');
const currentAllotmentStatus = document.getElementById('currentAllotmentStatus');

const complaintHostel = document.getElementById('complaintHostel');
const complaintMessage = document.getElementById('complaintMessage');
const complaintForm = document.getElementById('complaintForm');
const complaintMessageStatus = document.getElementById('complaintMessageStatus');


// Admin Panel elements
const adminLogoutBtn = document.getElementById('adminLogoutBtn');
const totalStudentsCount = document.getElementById('totalStudentsCount');
const pendingRequestsCount = document.getElementById('pendingRequestsCount');
const unresolvedComplaintsCount = document.getElementById('unresolvedComplaintsCount');
const totalRoomsFilledCount = document.getElementById('totalRoomsFilledCount');
const allotmentRequestsTableBody = document.getElementById('allotmentRequestsTableBody');
const complaintsTableBody = document.getElementById('complaintsTableBody');
const studentsTableBody = document.getElementById('studentsTableBody');
const occupancyDashboard = document.getElementById('occupancyDashboard');

// 3. UI Toggling Functions
function showSection(sectionId) {
    document.querySelectorAll('main section').forEach(section => {
        section.classList.remove('active');
        section.classList.add('hidden'); // Use hidden class for display:none
    });
    document.getElementById(sectionId).classList.add('active');
    document.getElementById(sectionId).classList.remove('hidden');
}

function showAuthForm(formId, title) {
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
    document.getElementById(formId).classList.add('active');
    authTitle.textContent = title;
    authError.textContent = ''; // Clear previous errors
}

function showDashboardContent(targetId) {
    document.querySelectorAll('.dashboard-content').forEach(content => {
        content.classList.remove('active');
        content.classList.add('hidden');
    });
    document.getElementById(targetId).classList.add('active');
    document.getElementById(targetId).classList.remove('hidden');

    document.querySelectorAll('.dashboard-nav .nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`.dashboard-nav .nav-btn[data-target="${targetId}"]`).classList.add('active');

    // Specific refresh for content sections
    if (targetId === 'allotmentStatusSection') {
        const currentUser = auth.currentUser;
        if (currentUser) {
            renderStudentAllotmentStatus(currentUser.uid);
        }
    } else if (targetId === 'adminAllotments') {
        renderAdminAllotmentRequests();
    } else if (targetId === 'adminComplaints') {
        renderAdminComplaints();
    } else if (targetId === 'adminStudents') {
        renderAdminStudents();
    } else if (targetId === 'adminRoomOccupancy') {
        renderAdminRoomOccupancy();
    }
}

// 4. Event Listeners for UI Toggling
showStudentLoginBtn.addEventListener('click', () => {
    showSection('authSection');
    showAuthForm('loginForm', 'Student Login');
});

showAdminLoginBtn.addEventListener('click', () => {
    showSection('authSection');
    showAuthForm('adminLoginForm', 'Admin Login');
});

showRegisterFormBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showAuthForm('registerForm', 'Create New Account');
});

showLoginFormBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showAuthForm('loginForm', 'Student Login');
});

// Student dashboard nav buttons
document.querySelectorAll('#studentDashboard .nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        showDashboardContent(e.target.dataset.target);
    });
});

// Admin panel nav buttons
document.querySelectorAll('#adminPanel .nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        showDashboardContent(e.target.dataset.target);
    });
});

// 5. Authentication Functions
// Student Registration
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('registerFullName').value;
    const year = document.getElementById('registerYear').value;
    const department = document.getElementById('registerDepartment').value;
    const rollNumber = document.getElementById('registerRollNumber').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    authError.textContent = '';
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        await db.collection('users').doc(user.uid).set({
            fullName,
            year,
            department,
            rollNumber,
            email,
            userType: 'student',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert('Registration successful! Please login.');
        showAuthForm('loginForm', 'Student Login');
        registerForm.reset();
    } catch (error) {
        authError.textContent = `Registration Error: ${error.message}`;
        console.error("Registration Error:", error);
    }
});

// Student Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rollNumber = document.getElementById('loginRollNumber').value;

    authError.textContent = '';
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        const userDoc = await db.collection('users').doc(user.uid).get();
        if (!userDoc.exists || userDoc.data().userType !== 'student' || userDoc.data().rollNumber !== rollNumber) {
            await auth.signOut(); // Logout if not a student or roll number mismatch
            throw new Error('Invalid student credentials or roll number mismatch.');
        }
        // UI will be handled by auth.onAuthStateChanged
    } catch (error) {
        authError.textContent = `Login Error: ${error.message}`;
        console.error("Login Error:", error);
    }
});

// Admin Login
const ADMIN_KEY = 'RECADMIN@734'; // Correct Admin Key
adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const adminKeyInput = document.getElementById('adminKey').value;

    authError.textContent = '';
    if (adminKeyInput === ADMIN_KEY) {
        // For simplicity, admin login doesn't use Firebase Auth directly.
        // In a real app, you might have an admin user in Firebase Auth
        // with a specific role flag in Firestore.
        localStorage.setItem('isAdminLoggedIn', 'true');
        showSection('adminPanel');
        loadAdminDashboardData();
    } else {
        authError.textContent = 'Invalid Admin Key.';
    }
    adminLoginForm.reset();
});

// Logout Functions
studentLogoutBtn.addEventListener('click', async () => {
    await auth.signOut();
    showSection('authSection');
    showAuthForm('loginForm', 'Student Login');
});

adminLogoutBtn.addEventListener('click', () => {
    localStorage.removeItem('isAdminLoggedIn');
    showSection('authSection');
    showAuthForm('adminLoginForm', 'Admin Login');
});

// Firebase Auth State Listener
auth.onAuthStateChanged(async (user) => {
    if (user) {
        // User is logged in
        const userDoc = await db.collection('users').doc(user.uid).get();
        if (userDoc.exists && userDoc.data().userType === 'student') {
            showSection('studentDashboard');
            setupStudentDashboard(userDoc.data());
            showDashboardContent('allotmentSection'); // Default student view
        } else {
            // Log out if user is not a student (e.g., if somehow an admin email was registered as student)
            await auth.signOut();
            showSection('authSection');
            showAuthForm('loginForm', 'Student Login');
        }
    } else {
        // User is logged out
        // Check for admin login status
        if (localStorage.getItem('isAdminLoggedIn') === 'true') {
            showSection('adminPanel');
            loadAdminDashboardData();
        } else {
            showSection('authSection');
            showAuthForm('loginForm', 'Student Login');
        }
    }
});

// 6. Student Dashboard Functions
async function setupStudentDashboard(studentData) {
    studentNameDisplay.textContent = studentData.fullName;
    confirmName.textContent = studentData.fullName;
    confirmRollNo.textContent = studentData.rollNumber;
    confirmYear.textContent = studentData.year;
    confirmDepartment.textContent = studentData.department;

    populateEligibleHostels(studentData.year);
    // Auto-fill complaint form details (optional, student can manually enter)
    complaintHostel.value = '';
}

function populateEligibleHostels(studentYear) {
    let eligibleHostelOptions = '<option value="">Select Block</option>';
    let eligibleBlocksText = '';

    // Define blocks based on student year
    const blocks = [];
    if (studentYear === '3rd Year' || studentYear === '4th Year') {
        blocks.push({ name: 'A-Block', desc: '3rd & 4th Year Boys' });
    }
    if (studentYear === '2nd Year' || studentYear === '3rd Year') {
        blocks.push({ name: 'B-Block', desc: '2nd & 3rd Year Boys' });
    }
    if (studentYear === '1st Year') {
        blocks.push({ name: 'C-Block', desc: '1st Year Boys' });
    }
    // Mandakini (Girls of any year) is always an option
    blocks.push({ name: 'Mandakini', desc: 'Girls of any year' });

    eligibleBlocksText = blocks.map(b => `${b.name} (${b.desc})`).join(', ');
    blocks.forEach(b => {
        eligibleHostelOptions += `<option value="${b.name}">${b.name}</option>`;
    });

    allotmentHostelSelect.innerHTML = eligibleHostelOptions;
    eligibleBlocksSpan.textContent = eligibleBlocksText;
}

hostelAllotmentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    allotmentMessage.textContent = '';
    const currentUser = auth.currentUser;
    if (!currentUser) {
        allotmentMessage.textContent = 'Please log in to request allotment.';
        allotmentMessage.style.color = '#f44336';
        return;
    }

    const hostelBlock = allotmentHostelSelect.value;
    const floorNumber = allotmentFloorSelect.value;
    const roomNumber = allotmentRoomSelect.value;

    if (!hostelBlock || !floorNumber || !roomNumber) {
        allotmentMessage.textContent = 'Please fill all allotment details.';
        allotmentMessage.style.color = '#f44336';
        return;
    }

    // Fetch student data for confirmation
    const studentDoc = await db.collection('users').doc(currentUser.uid).get();
    if (!studentDoc.exists) {
        allotmentMessage.textContent = 'Student data not found.';
        allotmentMessage.style.color = '#f44336';
        return;
    }
    const studentData = studentDoc.data();

    // Check if student already has a pending or allotted request
    const existingAllotment = await db.collection('hostelAllotments')
        .where('studentId', '==', currentUser.uid)
        .where('status', 'in', ['Pending', 'Allotted'])
        .get();

    if (!existingAllotment.empty) {
        allotmentMessage.textContent = 'You already have a pending or allotted hostel request.';
        allotmentMessage.style.color = '#f44336';
        return;
    }

    try {
        await db.collection('hostelAllotments').add({
            studentId: currentUser.uid,
            fullName: studentData.fullName,
            rollNumber: studentData.rollNumber,
            year: studentData.year,
            department: studentData.department,
            hostelBlock,
            floorNumber: parseInt(floorNumber),
            roomNumber: parseInt(roomNumber),
            status: 'Pending',
            requestedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        allotmentMessage.textContent = 'Hostel allotment request submitted successfully! Status: Pending.';
        allotmentMessage.style.color = 'var(--primary-color)'; // Using CSS variable
        hostelAllotmentForm.reset();
        renderStudentAllotmentStatus(currentUser.uid); // Update status immediately
    } catch (error) {
        allotmentMessage.textContent = `Error submitting request: ${error.message}`;
        allotmentMessage.style.color = '#f44336';
        console.error("Error submitting allotment request:", error);
    }
});

async function renderStudentAllotmentStatus(studentId) {
    currentAllotmentStatus.textContent = 'Loading status...';
    try {
        const snapshot = await db.collection('hostelAllotments')
            .where('studentId', '==', studentId)
            .orderBy('requestedAt', 'desc')
            .limit(1)
            .get();

        if (!snapshot.empty) {
            const allotment = snapshot.docs[0].data();
            let approvedDate = '';
            if (allotment.approvedAt) {
                approvedDate = new Date(allotment.approvedAt.toDate()).toLocaleString();
            } else if (allotment.rejectedAt) {
                 approvedDate = new Date(allotment.rejectedAt.toDate()).toLocaleString();
            }

            currentAllotmentStatus.innerHTML = `
                <p>Your current allotment status is: <strong class="status-${allotment.status.toLowerCase()}">${allotment.status}</strong></p>
                ${allotment.status === 'Allotted' ? `
                    <p>Hostel: ${allotment.hostelBlock}, Floor: ${allotment.floorNumber}, Room: ${allotment.roomNumber}</p>
                    <p>Confirmed on: ${approvedDate}</p>
                ` : allotment.status === 'Rejected' ? `
                    <p>Your request was rejected on: ${approvedDate}. Please contact admin for details.</p>
                ` : `<p>Your request is awaiting admin approval. Requested on: ${new Date(allotment.requestedAt.toDate()).toLocaleString()}</p>`}
            `;
        } else {
            currentAllotmentStatus.textContent = 'No hostel allotment requests found for you.';
        }
    } catch (error) {
        currentAllotmentStatus.textContent = `Error fetching allotment status: ${error.message}`;
        console.error("Error fetching allotment status:", error);
    }
}

// Complaint Portal
complaintForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    complaintMessageStatus.textContent = '';
    const currentUser = auth.currentUser;
    if (!currentUser) {
        complaintMessageStatus.textContent = 'Please log in to submit a complaint.';
        complaintMessageStatus.style.color = '#f44336';
        return;
    }

    const studentDoc = await db.collection('users').doc(currentUser.uid).get();
    if (!studentDoc.exists) {
        complaintMessageStatus.textContent = 'Student data not found.';
        complaintMessageStatus.style.color = '#f44336';
        return;
    }
    const studentData = studentDoc.data();

    const hostel = complaintHostel.value;
    const message = complaintMessage.value;

    if (!hostel || !message) {
        complaintMessageStatus.textContent = 'Please fill all complaint details.';
        complaintMessageStatus.style.color = '#f44336';
        return;
    }

    try {
        await db.collection('complaints').add({
            studentId: currentUser.uid,
            studentName: studentData.fullName,
            rollNumber: studentData.rollNumber,
            hostel,
            message,
            status: 'Unresolved',
            submittedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        complaintMessageStatus.textContent = 'Complaint submitted successfully! It will be reviewed by the admin.';
        complaintMessageStatus.style.color = 'var(--primary-color)';
        complaintForm.reset();
    } catch (error) {
        complaintMessageStatus.textContent = `Error submitting complaint: ${error.message}`;
        complaintMessageStatus.style.color = '#f44336';
        console.error("Error submitting complaint:", error);
    }
});

// 7. Admin Panel Functions
async function loadAdminDashboardData() {
    // Fetch and display counts
    const usersSnapshot = await db.collection('users').where('userType', '==', 'student').get();
    totalStudentsCount.textContent = usersSnapshot.size;

    const pendingAllotmentsSnapshot = await db.collection('hostelAllotments').where('status', '==', 'Pending').get();
    pendingRequestsCount.textContent = pendingAllotmentsSnapshot.size;

    const unresolvedComplaintsSnapshot = await db.collection('complaints').where('status', '==', 'Unresolved').get();
    unresolvedComplaintsCount.textContent = unresolvedComplaintsSnapshot.size;

    // Calculate total rooms filled (simplified - count unique room allocations)
    const allottedRoomsSnapshot = await db.collection('hostelAllotments').where('status', '==', 'Allotted').get();
    const occupiedRooms = new Set();
    allottedRoomsSnapshot.forEach(doc => {
        const data = doc.data();
        occupiedRooms.add(`${data.hostelBlock}-${data.floorNumber}-${data.roomNumber}`);
    });
    totalRoomsFilledCount.textContent = occupiedRooms.size;

    renderAdminAllotmentRequests();
    renderAdminComplaints();
    renderAdminStudents();
    renderAdminRoomOccupancy();
}

async function renderAdminAllotmentRequests() {
    allotmentRequestsTableBody.innerHTML = '<tr><td colspan="8">Loading requests...</td></tr>';
    try {
        const snapshot = await db.collection('hostelAllotments').orderBy('requestedAt', 'desc').get();
        let html = '';
        if (snapshot.empty) {
            html = '<tr><td colspan="8">No allotment requests found.</td></tr>';
        } else {
            snapshot.forEach(doc => {
                const req = doc.data();
                const docId = doc.id;
                html += `
                    <tr>
                        <td>${req.fullName}</td>
                        <td>${req.rollNumber}</td>
                        <td>${req.year}</td>
                        <td>${req.hostelBlock}</td>
                        <td>${req.floorNumber}</td>
                        <td>${req.roomNumber}</td>
                        <td><span class="status-${req.status.toLowerCase()}">${req.status}</span></td>
                        <td>
                            ${req.status === 'Pending' ? `
                                <button class="btn primary-btn" onclick="approveAllotment('${docId}', '${req.studentId}', '${req.hostelBlock}', ${req.floorNumber}, ${req.roomNumber})">Approve</button>
                                <button class="btn danger-btn" onclick="rejectAllotment('${docId}', '${req.studentId}')">Reject</button>
                            ` : ''}
                            <button class="btn action-btn" onclick="deleteAllotment('${docId}')">Delete</button>
                        </td>
                    </tr>
                `;
            });
        }
        allotmentRequestsTableBody.innerHTML = html;
    } catch (error) {
        allotmentRequestsTableBody.innerHTML = `<tr><td colspan="8" class="error-message">Error loading requests: ${error.message}</td></tr>`;
        console.error("Error rendering admin allotment requests:", error);
    }
}

async function approveAllotment(docId, studentId, hostelBlock, floorNumber, roomNumber) {
    if (!confirm('Are you sure you want to approve this allotment?')) return;

    try {
        // Check for room occupancy before approving
        const roomOccupancySnapshot = await db.collection('hostelAllotments')
            .where('hostelBlock', '==', hostelBlock)
            .where('floorNumber', '==', floorNumber)
            .where('roomNumber', '==', roomNumber)
            .where('status', '==', 'Allotted')
            .get();

        if (roomOccupancySnapshot.size >= 3) {
            alert('This room is already full (3 students). Cannot approve.');
            return;
        }

        // Check if student already has another 'Allotted' status
        const existingAllotment = await db.collection('hostelAllotments')
            .where('studentId', '==', studentId)
            .where('status', '==', 'Allotted')
            .get();

        if (!existingAllotment.empty) {
            alert('This student already has an "Allotted" status for another room. Please review or reject existing.');
            return;
        }

        await db.collection('hostelAllotments').doc(docId).update({
            status: 'Allotted',
            approvedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert('Allotment approved!');
        loadAdminDashboardData(); // Refresh data
    } catch (error) {
        alert(`Error approving allotment: ${error.message}`);
        console.error("Error approving allotment:", error);
    }
}

async function rejectAllotment(docId, studentId) {
    if (!confirm('Are you sure you want to reject this allotment?')) return;

    try {
        await db.collection('hostelAllotments').doc(docId).update({
            status: 'Rejected',
            rejectedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        alert('Allotment rejected!');
        loadAdminDashboardData(); // Refresh data
    } catch (error) {
        alert(`Error rejecting allotment: ${error.message}`);
        console.error("Error rejecting allotment:", error);
    }
}

async function deleteAllotment(docId) {
    if (!confirm('Are you sure you want to delete this allotment record?')) return;

    try {
        await db.collection('hostelAllotments').doc(docId).delete();
        alert('Allotment record deleted!');
        loadAdminDashboardData(); // Refresh data
    } catch (error) {
        alert(`Error deleting allotment: ${error.message}`);
        console.error("Error deleting allotment:", error);
    }
}

async function renderAdminComplaints() {
    complaintsTableBody.innerHTML = '<tr><td colspan="6">Loading complaints...</td></tr>';
    try {
        const snapshot = await db.collection('complaints').orderBy('submittedAt', 'desc').get();
        let html = '';
        if (snapshot.empty) {
            html = '<tr><td colspan="6">No complaints found.</td></tr>';
        } else {
            snapshot.forEach(doc => {
                const complaint = doc.data();
                const docId = doc.id;
                html += `
                    <tr>
                        <td>${complaint.studentName}</td>
                        <td>${complaint.rollNumber}</td>
                        <td>${complaint.hostel}</td>
                        <td>${complaint.message}</td>
                        <td><span class="status-${complaint.status.toLowerCase()}">${complaint.status}</span></td>
                        <td>
                            ${complaint.status === 'Unresolved' ? `
                                <button class="btn primary-btn" onclick="markComplaintResolved('${docId}')">Mark Resolved</button>
                            ` : `
                                <button class="btn secondary-btn" onclick="markComplaintUnresolved('${docId}')">Mark Unresolved</button>
                            `}
                            <button class="btn danger-btn" onclick="deleteComplaint('${docId}')">Delete</button>
                        </td>
                    </tr>
                `;
            });
        }
        complaintsTableBody.innerHTML = html;
    } catch (error) {
        complaintsTableBody.innerHTML = `<tr><td colspan="6" class="error-message">Error loading complaints: ${error.message}</td></tr>`;
        console.error("Error rendering admin complaints:", error);
    }
}

async function markComplaintResolved(docId) {
    if (!confirm('Mark this complaint as Resolved?')) return;
    try {
        await db.collection('complaints').doc(docId).update({ status: 'Resolved' });
        alert('Complaint marked as Resolved.');
        loadAdminDashboardData();
    } catch (error) {
        alert(`Error: ${error.message}`);
        console.error("Error marking complaint resolved:", error);
    }
}

async function markComplaintUnresolved(docId) {
    if (!confirm('Mark this complaint as Unresolved?')) return;
    try {
        await db.collection('complaints').doc(docId).update({ status: 'Unresolved' });
        alert('Complaint marked as Unresolved.');
        loadAdminDashboardData();
    } catch (error) {
        alert(`Error: ${error.message}`);
        console.error("Error marking complaint unresolved:", error);
    }
}

async function deleteComplaint(docId) {
    if (!confirm('Are you sure you want to delete this complaint?')) return;
    try {
        await db.collection('complaints').doc(docId).delete();
        alert('Complaint deleted.');
        loadAdminDashboardData();
    } catch (error) {
        alert(`Error: ${error.message}`);
        console.error("Error deleting complaint:", error);
    }
}

async function renderAdminStudents() {
    studentsTableBody.innerHTML = '<tr><td colspan="6">Loading student records...</td></tr>';
    try {
        const snapshot = await db.collection('users').where('userType', '==', 'student').get();
        let html = '';
        if (snapshot.empty) {
            html = '<tr><td colspan="6">No registered students found.</td></tr>';
        } else {
            snapshot.forEach(doc => {
                const student = doc.data();
                const docId = doc.id;
                html += `
                    <tr>
                        <td>${student.fullName}</td>
                        <td>${student.rollNumber}</td>
                        <td>${student.email}</td>
                        <td>${student.year}</td>
                        <td>${student.department}</td>
                        <td>
                            <button class="btn danger-btn" onclick="deleteStudent('${docId}')">Delete</button>
                            <!-- Update functionality would require a modal or separate page -->
                        </td>
                    </tr>
                `;
            });
        }
        studentsTableBody.innerHTML = html;
    } catch (error) {
        studentsTableBody.innerHTML = `<tr><td colspan="6" class="error-message">Error loading student records: ${error.message}</td></tr>`;
        console.error("Error rendering admin students:", error);
    }
}

async function deleteStudent(uid) {
    if (!confirm('Are you sure you want to delete this student record? This will also delete their associated hostel requests and complaints. Note: You may need to manually delete the user from Firebase Authentication if their email was used for login.')) return;

    try {
        // Delete user data from Firestore
        await db.collection('users').doc(uid).delete();

        // Optionally, delete related allotment requests and complaints
        const allotmentsSnapshot = await db.collection('hostelAllotments').where('studentId', '==', uid).get();
        const allotmentDeletions = allotmentsSnapshot.docs.map(doc => db.collection('hostelAllotments').doc(doc.id).delete());
        await Promise.all(allotmentDeletions);

        const complaintsSnapshot = await db.collection('complaints').where('studentId', '==', uid).get();
        const complaintDeletions = complaintsSnapshot.docs.map(doc => db.collection('complaints').doc(doc.id).delete());
        await Promise.all(complaintDeletions);

        // Client-side deletion of other users from Firebase Auth is NOT allowed for security.
        // It requires the Firebase Admin SDK (server-side) or for the user to delete their *own* account while logged in.
        alert('Student record (profile, allotments, complaints) deleted from Firestore. Please manually delete this user from the Firebase Authentication console if they were registered with email/password.');
        loadAdminDashboardData();
    } catch (error) {
        alert(`Error deleting student: ${error.message}`);
        console.error("Error deleting student:", error);
    }
}

async function renderAdminRoomOccupancy() {
    occupancyDashboard.innerHTML = 'Loading room occupancy...';
    try {
        const allottedRoomsSnapshot = await db.collection('hostelAllotments')
            .where('status', '==', 'Allotted')
            .get();

        const occupancy = {}; // { 'A-Block': { '1': { '1': ['std1', 'std2'], '2': ['std3'] }, ... } }

        allottedRoomsSnapshot.forEach(doc => {
            const data = doc.data();
            const { hostelBlock, floorNumber, roomNumber, fullName } = data;
            if (!occupancy[hostelBlock]) occupancy[hostelBlock] = {};
            if (!occupancy[hostelBlock][floorNumber]) occupancy[hostelBlock][floorNumber] = {};
            // Room number is the actual key for storing students in that room
            if (!occupancy[hostelBlock][floorNumber][roomNumber]) occupancy[hostelBlock][floorNumber][roomNumber] = [];
            occupancy[hostelBlock][floorNumber][roomNumber].push(fullName);
        });

        let html = '';
        const blocks = ['A-Block', 'B-Block', 'C-Block', 'Mandakini']; // Define order
        blocks.forEach(block => {
            html += `
                <div class="hostel-block-card">
                    <h4>${block}</h4>
            `;
            let hasOccupancy = false;
            for (let floor = 1; floor <= 4; floor++) {
                const floorOccupancy = occupancy[block]?.[floor] || {};
                let floorHasOccupancy = false;
                for (let room = 1; room <= 16; room++) {
                    if (floorOccupancy[room] && floorOccupancy[room].length > 0) {
                        floorHasOccupancy = true;
                        hasOccupancy = true;
                        break;
                    }
                }

                html += `<div class="floor-info"><strong>Floor ${floor}</strong>`;
                html += `<ul class="room-occupancy-list">`;
                for (let room = 1; room <= 16; room++) {
                    const occupants = floorOccupancy[room] || [];
                    const statusClass = occupants.length >= 3 ? 'full' : (occupants.length > 0 ? 'partially-filled' : 'available');
                    const statusText = occupants.length >= 3 ? 'Full' : (occupants.length > 0 ? `${occupants.length}/3` : 'Available');

                    html += `<li class="${statusClass}">
                                <span>Room ${room}:</span>
                                <span>${statusText} (${occupants.join(', ') || 'Empty'})</span>
                            </li>`;
                }
                html += `</ul></div>`;
            }
            if (!hasOccupancy) {
                html += `<p>No active allotments for this block yet.</p>`;
            }
            html += `</div>`;
        });
        occupancyDashboard.innerHTML = html;
    } catch (error) {
        occupancyDashboard.innerHTML = `<p class="error-message">Error loading room occupancy: ${error.message}</p>`;
        console.error("Error rendering admin room occupancy:", error);
    }
}


// Initial page load check
document.addEventListener('DOMContentLoaded', () => {
    // This will be handled by auth.onAuthStateChanged initially,
    // but ensure default auth section is visible if no one is logged in.
    if (!auth.currentUser && localStorage.getItem('isAdminLoggedIn') !== 'true') {
        showSection('authSection');
        showAuthForm('loginForm', 'Student Login');
    }
});