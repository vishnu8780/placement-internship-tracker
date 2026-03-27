import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";


actor {
  module Application {
    type Status = {
      #applied;
      #screening;
      #interview;
      #offer;
      #rejected;
      #withdrawn;
    };

    public type Application = {
      id : Nat;
      user : Principal;
      company : Text;
      role : Text;
      appType : Text;
      status : Status;
      appliedDate : Text;
      interviewDate : ?Text;
      notes : Text;
      contactName : Text;
      contactEmail : Text;
      createdAt : Int;
      updatedAt : Int;
    };

    public func compare(application1 : Application, application2 : Application) : Order.Order {
      Nat.compare(application1.id, application2.id);
    };
  };

  type DashboardStats = {
    total : Nat;
    applied : Nat;
    screening : Nat;
    interview : Nat;
    offer : Nat;
    rejected : Nat;
    withdrawn : Nat;
  };

  type Company = {
    id : Nat;
    name : Text;
    description : Text;
    eligibilityCriteria : Text;
    ctc : Text;
    role : Text;
    appType : Text;
    deadline : Text;
    createdAt : Int;
  };

  type Notification = {
    id : Nat;
    companyId : Nat;
    companyName : Text;
    message : Text;
    recipientPrincipal : Principal;
    createdAt : Int;
    read : Bool;
  };

  type UserProfile = {
    name : Text;
  };

  var applicationNextId = 1;
  var companyNextId = 1;
  var notificationNextId = 1;

  let applications = Map.empty<Nat, Application.Application>();
  let companies = Map.empty<Nat, Company>();
  let notifications = Map.empty<Nat, Notification>();

  let accessControlState = AccessControl.initState();
  let userProfiles = Map.empty<Principal, UserProfile>();

  include MixinAuthorization(accessControlState);

  func getNextApplicationId() : Nat {
    let id = applicationNextId;
    applicationNextId += 1;
    id;
  };

  func getNextCompanyId() : Nat {
    let id = companyNextId;
    companyNextId += 1;
    id;
  };

  func getNextNotificationId() : Nat {
    let id = notificationNextId;
    notificationNextId += 1;
    id;
  };

  // Allow any authenticated (non-anonymous) user to self-register as #user
  public shared ({ caller }) func registerCaller() : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous principals cannot register");
    };
    // Only register if currently a guest (avoid overwriting admin roles)
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      AccessControl.assignRole(accessControlState, caller, caller, #user);
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createApplication(application : Application.Application) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can create applications");
    };
    if (caller != application.user) {
      Runtime.trap("Unauthorized: Can only create applications for yourself");
    };
    let id = getNextApplicationId();
    let newApplication : Application.Application = {
      application with
      id;
      user = caller;
      createdAt = Time.now();
      updatedAt = Time.now();
    };
    applications.add(id, newApplication);
    id;
  };

  public shared ({ caller }) func createCompany(company : Company) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create companies");
    };
    let id = getNextCompanyId();
    let newCompany : Company = {
      company with
      id;
      createdAt = Time.now();
    };
    companies.add(id, newCompany);
    id;
  };

  public query ({ caller }) func getApplication(id : Nat) : async Application.Application {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view applications");
    };
    switch (applications.get(id)) {
      case (null) { Runtime.trap("Application not found") };
      case (?application) {
        if (caller != application.user and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own applications");
        };
        application;
      };
    };
  };

  public query ({ caller }) func getAllApplications() : async [Application.Application] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view applications");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let filteredApplications = applications.values().filter(
      func(app) {
        isAdmin or app.user == caller;
      }
    ).toArray();
    filteredApplications.sort();
  };

  public query ({ caller }) func getAllCompanies() : async [Company] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view companies");
    };
    companies.values().toArray();
  };

  public query ({ caller }) func getMyNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view notifications");
    };
    notifications.values().filter(
      func(notification) {
        notification.recipientPrincipal == caller;
      }
    ).toArray();
  };

  public query ({ caller }) func getUnreadNotificationCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view notification count");
    };
    var count = 0;
    for (notification in notifications.values()) {
      if (notification.recipientPrincipal == caller and not notification.read) {
        count += 1;
      };
    };
    count;
  };

  public query ({ caller }) func getApplicationsByStatus(status : Text) : async [Application.Application] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view applications");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    func filterByStatus(app : Application.Application) : Bool {
      switch (app.status, status) {
        case (#applied, "Applied") { true };
        case (#screening, "Screening") { true };
        case (#interview, "Interview") { true };
        case (#offer, "Offer") { true };
        case (#rejected, "Rejected") { true };
        case (#withdrawn, "Withdrawn") { true };
        case (_, _) { false };
      };
    };
    let filteredApplications = applications.values().filter(
      func(app) {
        (isAdmin or app.user == caller) and filterByStatus(app);
      }
    ).toArray();
    filteredApplications.sort();
  };

  public query ({ caller }) func getDashboardStats() : async DashboardStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can view dashboard stats");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let filteredApplications = applications.values().filter(
      func(app) {
        isAdmin or app.user == caller;
      }
    ).toArray();
    var applied = 0;
    var screening = 0;
    var interview = 0;
    var offer = 0;
    var rejected = 0;
    var withdrawn = 0;

    for (app in filteredApplications.vals()) {
      switch (app.status) {
        case (#applied) { applied += 1 };
        case (#screening) { screening += 1 };
        case (#interview) { interview += 1 };
        case (#offer) { offer += 1 };
        case (#rejected) { rejected += 1 };
        case (#withdrawn) { withdrawn += 1 };
      };
    };

    {
      total = filteredApplications.size();
      applied;
      screening;
      interview;
      offer;
      rejected;
      withdrawn;
    };
  };

  public shared ({ caller }) func updateApplication(id : Nat, updatedApplication : Application.Application) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can update applications");
    };
    switch (applications.get(id)) {
      case (null) { Runtime.trap("Application not found") };
      case (?existingApplication) {
        if (caller != existingApplication.user and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only modify your own applications");
        };
        let newApplication : Application.Application = {
          existingApplication with
          company = updatedApplication.company;
          role = updatedApplication.role;
          appType = updatedApplication.appType;
          status = updatedApplication.status;
          appliedDate = updatedApplication.appliedDate;
          interviewDate = updatedApplication.interviewDate;
          notes = updatedApplication.notes;
          contactName = updatedApplication.contactName;
          contactEmail = updatedApplication.contactEmail;
          updatedAt = Time.now();
        };
        applications.add(id, newApplication);
      };
    };
  };

  public shared ({ caller }) func deleteApplication(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can delete applications");
    };
    switch (applications.get(id)) {
      case (null) { Runtime.trap("Application not found") };
      case (?application) {
        if (caller != application.user and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own applications");
        };
        applications.remove(id);
      };
    };
  };

  public shared ({ caller }) func sendNotification(companyId : Nat, message : Text, recipientPrincipals : [Principal]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can send notifications");
    };
    switch (companies.get(companyId)) {
      case (null) { Runtime.trap("Company not found") };
      case (?company) {
        for (recipientPrincipal in recipientPrincipals.vals()) {
          let id = getNextNotificationId();
          let newNotification : Notification = {
            id;
            companyId;
            companyName = company.name;
            message;
            recipientPrincipal;
            createdAt = Time.now();
            read = false;
          };
          notifications.add(id, newNotification);
        };
      };
    };
  };

  public shared ({ caller }) func markNotificationRead(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only registered users can mark notifications as read");
    };
    switch (notifications.get(id)) {
      case (null) { Runtime.trap("Notification not found") };
      case (?notification) {
        if (notification.recipientPrincipal != caller) {
          Runtime.trap("Unauthorized: Can only modify your own notifications");
        };
        let updatedNotification : Notification = {
          notification with
          read = true;
        };
        notifications.add(id, updatedNotification);
      };
    };
  };

  public shared ({ caller }) func deleteCompany(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete companies");
    };
    if (not companies.containsKey(id)) { Runtime.trap("Company not found") };
    companies.remove(id);
  };
};
