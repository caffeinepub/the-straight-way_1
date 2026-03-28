import Time "mo:core/Time";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Float "mo:core/Float";
import Nat "mo:core/Nat";

actor {
  // Initialize authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type DrivingSession = {
    id : Nat;
    timestamp : Time.Time;
    distanceKm : Float;
    flowTimeSeconds : Nat;
    bestStreak : Nat;
  };

  type AggregateStats = {
    totalDistance : Float;
    totalFlowSeconds : Nat;
    personalBestStreak : Nat;
    sessionCount : Nat;
  };

  module DrivingSession {
    public func compare(s1 : DrivingSession, s2 : DrivingSession) : Order.Order {
      Nat.compare(s1.id, s2.id);
    };
  };

  let userSessions = Map.empty<Principal, [DrivingSession]>();
  var nextSessionId = 0;

  // Save a driving session for calling user
  public shared ({ caller }) func recordSession(distanceKm : Float, flowTimeSeconds : Nat, bestStreak : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can record sessions");
    };

    let newSession : DrivingSession = {
      id = nextSessionId;
      timestamp = Time.now();
      distanceKm;
      flowTimeSeconds;
      bestStreak;
    };

    switch (userSessions.get(caller)) {
      case (null) {
        userSessions.add(caller, [newSession]);
      };
      case (?existing) {
        userSessions.add(caller, existing.concat([newSession]));
      };
    };

    nextSessionId += 1;
  };

  // Get all sessions for calling user
  public query ({ caller }) func getMySessions() : async [DrivingSession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view sessions");
    };

    switch (userSessions.get(caller)) {
      case (null) { [] };
      case (?sessions) { sessions };
    };
  };

  // Calculate and return aggregate stats for calling user
  public query ({ caller }) func getMyAggregateStats() : async AggregateStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view stats");
    };

    let sessions = switch (userSessions.get(caller)) {
      case (null) { return emptyStats() };
      case (?s) { s };
    };

    let totalDistance = sessions.values().foldLeft(
      0.0,
      func(acc, session) { acc + session.distanceKm },
    );

    let totalFlow = sessions.values().foldLeft(
      0,
      func(acc, session) { acc + session.flowTimeSeconds },
    );

    let bestStreak = sessions.values().foldLeft(
      0,
      func(acc, session) { Nat.max(acc, session.bestStreak) },
    );

    {
      totalDistance;
      totalFlowSeconds = totalFlow;
      personalBestStreak = bestStreak;
      sessionCount = sessions.size();
    };
  };

  // Helper/default
  func emptyStats() : AggregateStats {
    {
      totalDistance = 0.0;
      totalFlowSeconds = 0;
      personalBestStreak = 0;
      sessionCount = 0;
    };
  };
};
