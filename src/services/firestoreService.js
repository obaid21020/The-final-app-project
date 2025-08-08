import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

class FirestoreService {
  constructor() {
    this.db = firestore();
    this.usersCollection = this.db.collection('users');
    this.companiesCollection = this.db.collection('companies');
    this.jobsCollection = this.db.collection('jobs');
    this.notificationsCollection = this.db.collection('notifications');
    this.matchesCollection = this.db.collection('matches');
    this.chatsCollection = this.db.collection('chats');
    this.messagesCollection = this.db.collection('messages');
  }

  // Create user profile in Firestore
  async createUserProfile(userData) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      const userProfile = {
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: currentUser.displayName,
        photoURL: currentUser.photoURL,
        userType: userData.userType, // 'job_seeker', 'company_poster', 'recruiter'
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        isProfileComplete: false,
        isActive: true,
        
        // User type specific fields
        profile: this.getInitialProfileByType(userData.userType),
      };

      await this.usersCollection.doc(currentUser.uid).set(userProfile);
      
      return {
        success: true,
        user: userProfile,
        message: 'Profile created successfully!'
      };
    } catch (error) {
      console.error('Error creating user profile:', error);
      return {
        success: false,
        error: error.message || 'Failed to create user profile'
      };
    }
  }

  // Get initial profile structure based on user type
  getInitialProfileByType(userType) {
    switch (userType) {
      case 'job_seeker':
        return {
          firstName: '',
          lastName: '',
          phone: '',
          location: '',
          bio: '',
          skills: [],
          experience: [],
          education: [],
          resume: null,
          portfolio: null,
          preferences: {
            jobTypes: [], // 'full-time', 'part-time', 'contract', 'internship'
            salaryRange: { min: 0, max: 0 },
            locations: [],
            remoteWork: false
          }
        };
      
      case 'company_poster':
        return {
          firstName: '',
          lastName: '',
          position: '',
          phone: '',
          company: {
            name: '',
            website: '',
            industry: '',
            size: '', // '1-10', '11-50', '51-200', '201-500', '500+'
            location: '',
            description: '',
            logo: null
          }
        };
      
      case 'recruiter':
        return {
          firstName: '',
          lastName: '',
          phone: '',
          agency: {
            name: '',
            website: '',
            specializations: [], // Industries they recruit for
            location: '',
            description: '',
            logo: null
          },
          clients: [], // Companies they recruit for
          specializations: [] // Job types/industries
        };
      
      default:
        return {};
    }
  }

  // Get user profile
  async getUserProfile(uid = null) {
    try {
      const userId = uid || auth().currentUser?.uid;
      if (!userId) {
        throw new Error('No user ID provided');
      }

      const userDoc = await this.usersCollection.doc(userId).get();
      
      if (!userDoc.exists) {
        return {
          success: false,
          error: 'User profile not found'
        };
      }

      return {
        success: true,
        user: userDoc.data()
      };
    } catch (error) {
      console.error('Error getting user profile:', error);
      return {
        success: false,
        error: error.message || 'Failed to get user profile'
      };
    }
  }

  // Update user profile
  async updateUserProfile(updates) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      const updateData = {
        ...updates,
        updatedAt: firestore.FieldValue.serverTimestamp()
      };

      await this.usersCollection.doc(currentUser.uid).update(updateData);
      
      return {
        success: true,
        message: 'Profile updated successfully!'
      };
    } catch (error) {
      console.error('Error updating user profile:', error);
      return {
        success: false,
        error: error.message || 'Failed to update user profile'
      };
    }
  }

  // Check if user profile exists
  async checkUserProfileExists(uid = null) {
    try {
      const userId = uid || auth().currentUser?.uid;
      console.log('Checking profile for userId:', userId); // Debug log
      
      if (!userId) {
        console.log('No userId provided'); // Debug log
        return { success: false, exists: false };
      }

          const userDoc = await this.usersCollection.doc(userId).get();
    const docExists = userDoc.exists(); // Call exists as a function
    console.log('Firestore document exists:', docExists); // Debug log
    
    if (docExists) {
      console.log('User data:', userDoc.data()); // Debug log
    }
    
    return {
      success: true,
      exists: docExists,
      user: docExists ? userDoc.data() : null
    };
    } catch (error) {
      console.error('Error checking user profile:', error);
      return {
        success: false,
        exists: false,
        error: error.message
      };
    }
  }

  // Listen to user profile changes
  subscribeToUserProfile(uid, callback) {
    const userId = uid || auth().currentUser?.uid;
    if (!userId) {
      callback({ success: false, error: 'No user ID provided' });
      return () => {};
    }

    return this.usersCollection.doc(userId).onSnapshot(
      (doc) => {
        if (doc.exists) {
          callback({ success: true, user: doc.data() });
        } else {
          callback({ success: false, error: 'User profile not found' });
        }
      },
      (error) => {
        console.error('Error listening to user profile:', error);
        callback({ success: false, error: error.message });
      }
    );
  }

  // Delete user profile
  async deleteUserProfile(uid = null) {
    try {
      const userId = uid || auth().currentUser?.uid;
      if (!userId) {
        throw new Error('No user ID provided');
      }

      await this.usersCollection.doc(userId).delete();
      
      return {
        success: true,
        message: 'Profile deleted successfully!'
      };
    } catch (error) {
      console.error('Error deleting user profile:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete user profile'
      };
    }
  }

  // Get users by type (for admin/analytics)
  async getUsersByType(userType, limit = 10) {
    try {
      const snapshot = await this.usersCollection
        .where('userType', '==', userType)
        .where('isActive', '==', true)
        .limit(limit)
        .get();

      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      return {
        success: true,
        users,
        count: users.length
      };
    } catch (error) {
      console.error('Error getting users by type:', error);
      return {
        success: false,
        error: error.message || 'Failed to get users'
      };
    }
  }

  // Job Posting Functions
  
  // Create a new job post
  async createJobPost(jobData) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Get user profile to verify they can post jobs
      const userProfile = await this.getUserProfile(currentUser.uid);
      if (!userProfile.success || !['company_poster', 'recruiter'].includes(userProfile.user.userType)) {
        throw new Error('Only company representatives and recruiters can post jobs');
      }

      const jobPost = {
        id: this.db.collection('jobs').doc().id,
        title: jobData.title,
        description: jobData.description,
        company: jobData.company,
        location: jobData.location,
        jobType: jobData.jobType, // 'full-time', 'part-time', 'contract', 'internship'
        experience: jobData.experience, // 'entry', 'mid', 'senior', 'executive'
        salary: jobData.salary,
        requirements: jobData.requirements || [],
        benefits: jobData.benefits || [],
        
        // Author information
        postedBy: {
          uid: currentUser.uid,
          name: userProfile.user.profile.firstName + ' ' + userProfile.user.profile.lastName,
          userType: userProfile.user.userType,
          company: userProfile.user.userType === 'company_poster' ? 
            userProfile.user.profile.company.name : 
            jobData.company
        },
        
        // Metadata
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        isActive: true,
        views: 0,
        applications: 0,
      };

      await this.jobsCollection.doc(jobPost.id).set(jobPost);
      
      return {
        success: true,
        job: jobPost,
        message: 'Job posted successfully!'
      };
    } catch (error) {
      console.error('Error creating job post:', error);
      return {
        success: false,
        error: error.message || 'Failed to create job post'
      };
    }
  }

  // Get job posts for job seekers
  async getJobPosts(limit = 20) {
    try {
      // Simplified query to avoid index requirement
      const snapshot = await this.jobsCollection
        .orderBy('createdAt', 'desc')
        .limit(limit * 2) // Get more to filter
        .get();

      const jobs = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(job => job.isActive !== false) // Filter active jobs
        .slice(0, limit);
      
      return {
        success: true,
        jobs,
        count: jobs.length
      };
    } catch (error) {
      console.error('Error getting job posts:', error);
      return {
        success: false,
        error: error.message || 'Failed to get job posts'
      };
    }
  }

  // Get job seekers for recruiters/companies
  async getJobSeekers(limit = 20) {
    try {
      // Simplified query to avoid index requirement
      const snapshot = await this.usersCollection
        .where('userType', '==', 'job_seeker')
        .limit(limit * 2) // Get more to filter
        .get();

      const jobSeekers = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(user => user.isActive !== false) // Filter active users
        .sort((a, b) => (b.updatedAt?.toDate() || new Date(0)) - (a.updatedAt?.toDate() || new Date(0))) // Sort by updatedAt
        .slice(0, limit);
      
      return {
        success: true,
        users: jobSeekers,
        count: jobSeekers.length
      };
    } catch (error) {
      console.error('Error getting job seekers:', error);
      return {
        success: false,
        error: error.message || 'Failed to get job seekers'
      };
    }
  }

  // Update profile completion status
  async updateProfileCompletion(isComplete = true) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      await this.usersCollection.doc(currentUser.uid).update({
        isProfileComplete: isComplete,
        updatedAt: firestore.FieldValue.serverTimestamp()
      });

      return {
        success: true,
        message: 'Profile completion status updated'
      };
    } catch (error) {
      console.error('Error updating profile completion:', error);
      return {
        success: false,
        error: error.message || 'Failed to update profile'
      };
    }
  }

  // Update user profile data
  async updateUserProfile(profileData) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Calculate profile completion
      const isComplete = this.calculateProfileCompletion(profileData);

      await this.usersCollection.doc(currentUser.uid).update({
        profile: profileData,
        isProfileComplete: isComplete,
        updatedAt: firestore.FieldValue.serverTimestamp()
      });

      return {
        success: true,
        message: 'Profile updated successfully',
        isComplete
      };
    } catch (error) {
      console.error('Error updating user profile:', error);
      return {
        success: false,
        error: error.message || 'Failed to update profile'
      };
    }
  }

  // Update specific profile section
  async updateProfileSection(sectionData, userType) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Get current profile
      const currentProfile = await this.getUserProfile(currentUser.uid);
      if (!currentProfile.success) {
        throw new Error('Failed to get current profile');
      }

      // Merge the section data with existing profile
      const updatedProfile = {
        ...currentProfile.user.profile,
        ...sectionData
      };

      // Calculate profile completion
      const isComplete = this.calculateProfileCompletion(updatedProfile, userType);

      await this.usersCollection.doc(currentUser.uid).update({
        profile: updatedProfile,
        isProfileComplete: isComplete,
        updatedAt: firestore.FieldValue.serverTimestamp()
      });

      return {
        success: true,
        message: 'Profile section updated successfully',
        profile: updatedProfile,
        isComplete
      };
    } catch (error) {
      console.error('Error updating profile section:', error);
      return {
        success: false,
        error: error.message || 'Failed to update profile section'
      };
    }
  }

  // Calculate profile completion percentage
  calculateProfileCompletion(profile, userType) {
    if (!profile) return false;

    let completedFields = 0;
    let totalFields = 0;

    // Common required fields for all user types
    const requiredFields = ['firstName', 'lastName'];
    requiredFields.forEach(field => {
      totalFields++;
      if (profile[field] && profile[field].trim()) {
        completedFields++;
      }
    });

    // User type specific requirements
    if (userType === 'job_seeker') {
      // Job seeker specific fields
      const jobSeekerFields = [
        'bio',
        'location',
        'skills',
        'experience',
        'education'
      ];
      
      jobSeekerFields.forEach(field => {
        totalFields++;
        if (field === 'skills' || field === 'experience' || field === 'education') {
          if (profile[field] && Array.isArray(profile[field]) && profile[field].length > 0) {
            completedFields++;
          }
        } else if (profile[field] && profile[field].trim()) {
          completedFields++;
        }
      });

      // Preferences
      totalFields++;
      if (profile.preferences && (
        profile.preferences.jobTypes?.length > 0 ||
        profile.preferences.salaryRange?.min > 0 ||
        profile.preferences.salaryRange?.max > 0
      )) {
        completedFields++;
      }

    } else if (userType === 'company_poster') {
      // Company representative specific fields
      totalFields += 4; // position, company.name, company.industry, company.description
      
      if (profile.position && profile.position.trim()) completedFields++;
      if (profile.company?.name && profile.company.name.trim()) completedFields++;
      if (profile.company?.industry && profile.company.industry.trim()) completedFields++;
      if (profile.company?.description && profile.company.description.trim()) completedFields++;

    } else if (userType === 'recruiter') {
      // Recruiter specific fields
      totalFields += 3; // agency.name, agency.description, agency.specializations
      
      if (profile.agency?.name && profile.agency.name.trim()) completedFields++;
      if (profile.agency?.description && profile.agency.description.trim()) completedFields++;
      if (profile.agency?.specializations && profile.agency.specializations.length > 0) completedFields++;
    }

    // Consider profile complete if 80% or more fields are filled
    const completionPercentage = (completedFields / totalFields) * 100;
    return completionPercentage >= 80;
  }

  // Get profile completion percentage for display
  getProfileCompletionPercentage(profile, userType) {
    if (!profile) return 0;

    let completedFields = 0;
    let totalFields = 0;

    // Common fields
    if (profile.firstName) completedFields++;
    totalFields++;
    if (profile.lastName) completedFields++;
    totalFields++;
    if (profile.phone) completedFields++;
    totalFields++;

    // User type specific fields
    if (userType === 'job_seeker') {
      if (profile.location) completedFields++;
      totalFields++;
      if (profile.bio) completedFields++;
      totalFields++;
      if (profile.skills && profile.skills.length > 0) completedFields++;
      totalFields++;
      if (profile.experience && profile.experience.length > 0) completedFields++;
      totalFields++;
      if (profile.education && profile.education.length > 0) completedFields++;
      totalFields++;
    } else if (userType === 'company_poster') {
      if (profile.position) completedFields++;
      totalFields++;
      if (profile.company?.name) completedFields++;
      totalFields++;
      if (profile.company?.industry) completedFields++;
      totalFields++;
      if (profile.company?.description) completedFields++;
      totalFields++;
    } else if (userType === 'recruiter') {
      if (profile.agency?.name) completedFields++;
      totalFields++;
      if (profile.agency?.specializations && profile.agency.specializations.length > 0) completedFields++;
      totalFields++;
    }

    return Math.round((completedFields / totalFields) * 100);
  }

  // Job Application Functions
  
  // Apply to a job
  async applyToJob(jobId) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Check if user already applied
      const applicationExists = await this.db
        .collection('applications')
        .where('jobId', '==', jobId)
        .where('applicantId', '==', currentUser.uid)
        .get();

      if (!applicationExists.empty) {
        return {
          success: false,
          error: 'You have already applied to this job'
        };
      }

      // Create application
      const applicationData = {
        jobId,
        applicantId: currentUser.uid,
        status: 'applied', // 'applied', 'reviewed', 'shortlisted', 'rejected', 'hired'
        appliedAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      const applicationRef = await this.db.collection('applications').add(applicationData);

      // Update job application count
      await this.jobsCollection.doc(jobId).update({
        applications: firestore.FieldValue.increment(1),
        updatedAt: firestore.FieldValue.serverTimestamp()
      });

      return {
        success: true,
        applicationId: applicationRef.id,
        message: 'Application submitted successfully!'
      };
    } catch (error) {
      console.error('Error applying to job:', error);
      return {
        success: false,
        error: error.message || 'Failed to apply to job'
      };
    }
  }

  // Ignore a job (for swipe left)
  async ignoreJob(jobId) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Add to ignored jobs
      const ignoreData = {
        jobId,
        userId: currentUser.uid,
        ignoredAt: firestore.FieldValue.serverTimestamp(),
      };

      await this.db.collection('ignoredJobs').add(ignoreData);

      return {
        success: true,
        message: 'Job ignored'
      };
    } catch (error) {
      console.error('Error ignoring job:', error);
      return {
        success: false,
        error: error.message || 'Failed to ignore job'
      };
    }
  }

  // Get jobs for job seeker (excluding applied and ignored)
  async getJobsForJobSeeker(limit = 20) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Get applied job IDs
      const appliedJobs = await this.db
        .collection('applications')
        .where('applicantId', '==', currentUser.uid)
        .get();
      
      const appliedJobIds = appliedJobs.docs.map(doc => doc.data().jobId);

      // Get ignored job IDs
      const ignoredJobs = await this.db
        .collection('ignoredJobs')
        .where('userId', '==', currentUser.uid)
        .get();
      
      const ignoredJobIds = ignoredJobs.docs.map(doc => doc.data().jobId);

      // Combine excluded job IDs
      const excludedJobIds = [...appliedJobIds, ...ignoredJobIds];

      // Get available jobs - simplified query to avoid index requirement
      let query = this.jobsCollection
        .orderBy('createdAt', 'desc')
        .limit(limit * 2); // Get more to filter out excluded ones

      const snapshot = await query.get();
      
      const jobs = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(job => {
          // Filter for active jobs and exclude applied/ignored jobs
          return (job.isActive !== false) && !excludedJobIds.includes(job.id);
        })
        .slice(0, limit);
      
      return {
        success: true,
        jobs,
        count: jobs.length
      };
    } catch (error) {
      console.error('Error getting jobs for job seeker:', error);
      return {
        success: false,
        error: error.message || 'Failed to get jobs'
      };
    }
  }

  // Get user's job applications
  async getUserApplications(limit = 20) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      const snapshot = await this.db
        .collection('applications')
        .where('applicantId', '==', currentUser.uid)
        .orderBy('appliedAt', 'desc')
        .limit(limit)
        .get();

      const applications = [];
      
      for (const doc of snapshot.docs) {
        const applicationData = { id: doc.id, ...doc.data() };
        
        // Get job details
        const jobDoc = await this.jobsCollection.doc(applicationData.jobId).get();
        if (jobDoc.exists) {
          applicationData.job = { id: jobDoc.id, ...jobDoc.data() };
        }
        
        applications.push(applicationData);
      }
      
      return {
        success: true,
        applications,
        count: applications.length
      };
    } catch (error) {
      console.error('Error getting user applications:', error);
      return {
        success: false,
        error: error.message || 'Failed to get applications'
      };
    }
  }

  // Get applications for a job (for recruiters/companies)
  async getJobApplications(jobId, limit = 20) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Verify user owns this job
      const jobDoc = await this.jobsCollection.doc(jobId).get();
      if (!jobDoc.exists || jobDoc.data().postedBy?.uid !== currentUser.uid) {
        throw new Error('Unauthorized access to job applications');
      }

      const snapshot = await this.db
        .collection('applications')
        .where('jobId', '==', jobId)
        .orderBy('appliedAt', 'desc')
        .limit(limit)
        .get();

      const applications = [];
      
      for (const doc of snapshot.docs) {
        const applicationData = { id: doc.id, ...doc.data() };
        
        // Get applicant details
        const userDoc = await this.usersCollection.doc(applicationData.applicantId).get();
        if (userDoc.exists) {
          applicationData.applicant = { id: userDoc.id, ...userDoc.data() };
        }
        
        applications.push(applicationData);
      }
      
      return {
        success: true,
        applications,
        count: applications.length
      };
    } catch (error) {
      console.error('Error getting job applications:', error);
      return {
        success: false,
        error: error.message || 'Failed to get job applications'
      };
    }
  }

  // ===== NOTIFICATION & MATCHING SYSTEM =====

  // Create notification when someone swipes right
  async createSwipeNotification(targetUserId, jobId, swipeType) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      const userProfile = await this.getUserProfile(currentUser.uid);
      if (!userProfile.success) {
        throw new Error('Failed to get user profile');
      }

      const profile = userProfile.user.profile || {};
      const firstName = profile.firstName || '';
      const lastName = profile.lastName || '';
      const fullName = `${firstName} ${lastName}`.trim() || 'Someone';

      const notification = {
        id: this.db.collection('notifications').doc().id,
        type: 'swipe_notification',
        fromUserId: currentUser.uid,
        toUserId: targetUserId,
        jobId: jobId,
        swipeType: swipeType, // 'apply' or 'interest'
        fromUserName: fullName,
        fromUserType: userProfile.user.userType || 'user',
        isRead: false,
        createdAt: firestore.FieldValue.serverTimestamp(),
        expiresAt: firestore.FieldValue.serverTimestamp(), // Set expiration if needed
      };

      await this.notificationsCollection.doc(notification.id).set(notification);

      // Check if this creates a match
      await this.checkForMatch(currentUser.uid, targetUserId, jobId);

      return {
        success: true,
        notificationId: notification.id
      };
    } catch (error) {
      console.error('Error creating swipe notification:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Check if two users have mutually swiped right (match)
  async checkForMatch(userId1, userId2, jobId) {
    try {
      let isMatch = false;
      
      if (jobId === 'candidate_interest' || !jobId) {
        // Check for candidate interest mutual match
        // Check if userId1 (recruiter) showed interest in userId2 (candidate)
        const interest1 = await this.db
          .collection('candidateInterests')
          .where('recruiterId', '==', userId1)
          .where('candidateId', '==', userId2)
          .get();

        // Check if userId2 (candidate) applied to any job posted by userId1 (recruiter)
        const application2 = await this.db
          .collection('applications')
          .where('applicantId', '==', userId2)
          .get();

        // Check if any of these applications are for jobs posted by userId1
        let hasAppliedToRecruiterJob = false;
        for (const appDoc of application2.docs) {
          const jobSnapshot = await this.jobsCollection.doc(appDoc.data().jobId).get();
          if (jobSnapshot.exists && jobSnapshot.data().postedBy?.userId === userId1) {
            hasAppliedToRecruiterJob = true;
            break;
          }
        }

        isMatch = !interest1.empty && hasAppliedToRecruiterJob;
      } else {
        // Original job application matching logic
        const application1 = await this.db
          .collection('applications')
          .where('applicantId', '==', userId1)
          .where('jobId', '==', jobId)
          .get();

        const application2 = await this.db
          .collection('applications') 
          .where('applicantId', '==', userId2)
          .where('jobId', '==', jobId)
          .get();

        isMatch = !application1.empty && !application2.empty;
      }

      if (isMatch) {
        // It's a match! Create match record and chat
        const matchId = this.db.collection('matches').doc().id;
        
        const match = {
          id: matchId,
          user1Id: userId1,
          user2Id: userId2,
          jobId: jobId || 'candidate_interest',
          createdAt: firestore.FieldValue.serverTimestamp(),
          isActive: true,
          chatId: null // Will be set when chat is created
        };

        await this.matchesCollection.doc(matchId).set(match);

        // Create chat for the match
        const chatId = await this.createMatchChat(matchId, userId1, userId2, jobId || 'candidate_interest');
        
        // Update match with chatId
        await this.matchesCollection.doc(matchId).update({ chatId });

        // Send match notifications to both users
        await this.createMatchNotification(userId1, userId2, jobId || 'candidate_interest', matchId);
        await this.createMatchNotification(userId2, userId1, jobId || 'candidate_interest', matchId);

        return {
          success: true,
          isMatch: true,
          matchId,
          chatId
        };
      }

      return {
        success: true,
        isMatch: false
      };
    } catch (error) {
      console.error('Error checking for match:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Create match notification
  async createMatchNotification(toUserId, fromUserId, jobId, matchId) {
    try {
      const fromUserProfile = await this.getUserProfile(fromUserId);
      
      let fromUserName = 'Someone';
      if (fromUserProfile.success && fromUserProfile.user.profile) {
        const profile = fromUserProfile.user.profile;
        const firstName = profile.firstName || '';
        const lastName = profile.lastName || '';
        fromUserName = `${firstName} ${lastName}`.trim() || 'Someone';
      }

      const notification = {
        id: this.db.collection('notifications').doc().id,
        type: 'match_notification',
        fromUserId: fromUserId,
        toUserId: toUserId,
        jobId: jobId,
        matchId: matchId,
        fromUserName: fromUserName,
        isRead: false,
        createdAt: firestore.FieldValue.serverTimestamp(),
      };

      await this.notificationsCollection.doc(notification.id).set(notification);
      
      return { success: true };
    } catch (error) {
      console.error('Error creating match notification:', error);
      return { success: false, error: error.message };
    }
  }

  // Create chat for matched users
  async createMatchChat(matchId, user1Id, user2Id, jobId) {
    try {
      const chatId = this.db.collection('chats').doc().id;
      
      const chat = {
        id: chatId,
        matchId: matchId,
        participants: [user1Id, user2Id],
        jobId: jobId,
        createdAt: firestore.FieldValue.serverTimestamp(),
        lastMessage: null,
        lastMessageAt: null,
        isActive: true
      };

      await this.chatsCollection.doc(chatId).set(chat);
      
      return chatId;
    } catch (error) {
      console.error('Error creating match chat:', error);
      throw error;
    }
  }

  // Get notifications for user
  async getUserNotifications(limit = 20) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Simplified query to avoid index requirement
      const snapshot = await this.notificationsCollection
        .where('toUserId', '==', currentUser.uid)
        .limit(limit * 2) // Get more to sort and filter
        .get();

      const notifications = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => {
          // Sort by createdAt descending (newest first)
          const timeA = a.createdAt?.toDate() || new Date(0);
          const timeB = b.createdAt?.toDate() || new Date(0);
          return timeB - timeA;
        })
        .slice(0, limit);
      
      return {
        success: true,
        notifications
      };
    } catch (error) {
      console.error('Error getting user notifications:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Mark notification as read
  async markNotificationAsRead(notificationId) {
    try {
      await this.notificationsCollection.doc(notificationId).update({
        isRead: true,
        readAt: firestore.FieldValue.serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return { success: false, error: error.message };
    }
  }

  // Get user matches
  async getUserMatches(limit = 20) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      // Simplified queries to avoid index requirement
      const snapshot = await this.matchesCollection
        .where('user1Id', '==', currentUser.uid)
        .get();

      const snapshot2 = await this.matchesCollection
        .where('user2Id', '==', currentUser.uid)
        .get();

      const matches = [...snapshot.docs, ...snapshot2.docs]
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(match => match.isActive !== false) // Filter active matches
        .sort((a, b) => (b.createdAt?.toDate() || new Date(0)) - (a.createdAt?.toDate() || new Date(0)))
        .slice(0, limit);
      
      return {
        success: true,
        matches
      };
    } catch (error) {
      console.error('Error getting user matches:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Send message in chat
  async sendMessage(chatId, messageText) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      const messageId = this.db.collection('messages').doc().id;
      
      const message = {
        id: messageId,
        chatId: chatId,
        senderId: currentUser.uid,
        text: messageText,
        createdAt: firestore.FieldValue.serverTimestamp(),
        isRead: false
      };

      await this.messagesCollection.doc(messageId).set(message);

      // Update chat with last message
      await this.chatsCollection.doc(chatId).update({
        lastMessage: messageText,
        lastMessageAt: firestore.FieldValue.serverTimestamp()
      });

      return {
        success: true,
        messageId
      };
    } catch (error) {
      console.error('Error sending message:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get chat messages
  async getChatMessages(chatId, limit = 50) {
    try {
      // Simplified query to avoid index requirement
      const snapshot = await this.messagesCollection
        .where('chatId', '==', chatId)
        .limit(limit * 2) // Get more to sort
        .get();

      const messages = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => {
          // Sort by createdAt ascending (oldest first for chat)
          const timeA = a.createdAt?.toDate() || new Date(0);
          const timeB = b.createdAt?.toDate() || new Date(0);
          return timeA - timeB;
        })
        .slice(0, limit);
      
      return {
        success: true,
        messages
      };
    } catch (error) {
      console.error('Error getting chat messages:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Show interest in candidate (for recruiters/companies)
  async showInterestInCandidate(candidateId) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      const interestId = this.db.collection('candidateInterests').doc().id;
      
      const interest = {
        id: interestId,
        recruiterId: currentUser.uid,
        candidateId: candidateId,
        createdAt: firestore.FieldValue.serverTimestamp(),
        isActive: true
      };

      await this.db.collection('candidateInterests').doc(interestId).set(interest);

      return {
        success: true,
        interestId
      };
    } catch (error) {
      console.error('Error showing interest in candidate:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Check if recruiter has already shown interest in candidate
  async hasShownInterest(candidateId) {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) {
        throw new Error('No authenticated user found');
      }

      const snapshot = await this.db
        .collection('candidateInterests')
        .where('recruiterId', '==', currentUser.uid)
        .where('candidateId', '==', candidateId)
        .get();

      return {
        success: true,
        hasShownInterest: !snapshot.empty
      };
    } catch (error) {
      console.error('Error checking interest:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default new FirestoreService();