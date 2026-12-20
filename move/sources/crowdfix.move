/// Public civic issue reports. Anyone can report an issue or support one.
/// The account that published the module reviews them, and reporters earn
/// points for each issue that gets resolved.
module crowdfix::crowdfix_core {
    use std::signer;
    use std::string::{Self, String};
    use std::vector;
    use aptos_std::table::{Self, Table};
    use aptos_framework::event;
    use aptos_framework::timestamp;

    const E_ISSUE_NOT_FOUND: u64 = 2;
    const E_NOT_AUTHORIZED: u64 = 3;
    const E_ALREADY_REVIEWED: u64 = 4;
    const E_ALREADY_VOTED: u64 = 5;
    const E_EMPTY_FIELD: u64 = 6;
    const E_FIELD_TOO_LONG: u64 = 7;

    const STATUS_PENDING: u8 = 0;
    const STATUS_RESOLVED: u8 = 1;
    const STATUS_REJECTED: u8 = 2;

    const POINTS_PER_FIX: u64 = 10;
    const SECONDS_PER_DAY: u64 = 86400;
    const MAX_SHORT_TEXT: u64 = 100;
    const MAX_LONG_TEXT: u64 = 1000;

    struct Issue has store, drop, copy {
        id: u64,
        reporter: address,
        category: String,
        description: String,
        location: String,
        image_url: String,
        status: u8,
        votes: u64,
        timestamp: u64,
    }

    struct UserProfile has key {
        total_issues: u64,
        resolved_issues: u64,
        crowd_points: u64,
        current_streak: u64,
        last_report_day: u64,
    }

    struct Vote has copy, drop, store {
        issue_id: u64,
        voter: address,
    }

    struct State has key {
        // The issue with id N is stored at index N - 1.
        issues: vector<Issue>,
        votes: Table<Vote, bool>,
        admin: address,
    }

    #[event]
    struct IssueReported has drop, store {
        id: u64,
        reporter: address,
        category: String,
    }

    #[event]
    struct IssueReviewed has drop, store {
        id: u64,
        reporter: address,
        status: u8,
        points_awarded: u64,
    }

    #[event]
    struct IssueSupported has drop, store {
        id: u64,
        voter: address,
    }

    fun init_module(account: &signer) {
        move_to(account, State {
            issues: vector::empty(),
            votes: table::new(),
            admin: signer::address_of(account),
        });
    }

    public entry fun report_issue(
        reporter: &signer,
        category: String,
        description: String,
        location: String,
        image_url: String
    ) acquires State, UserProfile {
        check_text(&category, MAX_SHORT_TEXT);
        check_text(&description, MAX_LONG_TEXT);
        check_text(&location, MAX_SHORT_TEXT);
        assert!(string::length(&image_url) <= MAX_LONG_TEXT, E_FIELD_TOO_LONG);

        let reporter_addr = signer::address_of(reporter);
        let now = timestamp::now_seconds();
        let state = borrow_global_mut<State>(@crowdfix);
        let id = vector::length(&state.issues) + 1;
        vector::push_back(&mut state.issues, Issue {
            id,
            reporter: reporter_addr,
            category,
            description,
            location,
            image_url,
            status: STATUS_PENDING,
            votes: 0,
            timestamp: now,
        });

        if (!exists<UserProfile>(reporter_addr)) {
            move_to(reporter, UserProfile {
                total_issues: 0,
                resolved_issues: 0,
                crowd_points: 0,
                current_streak: 0,
                last_report_day: 0,
            });
        };
        let profile = borrow_global_mut<UserProfile>(reporter_addr);
        let today = now / SECONDS_PER_DAY;
        if (profile.total_issues == 0 || today > profile.last_report_day + 1) {
            profile.current_streak = 1;
        } else if (today == profile.last_report_day + 1) {
            profile.current_streak = profile.current_streak + 1;
        };
        profile.last_report_day = today;
        profile.total_issues = profile.total_issues + 1;

        event::emit(IssueReported { id, reporter: reporter_addr, category });
    }

    /// Each account can support an issue once.
    public entry fun vote_issue(voter: &signer, issue_id: u64) acquires State {
        let voter_addr = signer::address_of(voter);
        let state = borrow_global_mut<State>(@crowdfix);
        let issue = borrow_issue_mut(&mut state.issues, issue_id);
        let vote = Vote { issue_id, voter: voter_addr };
        assert!(!table::contains(&state.votes, vote), E_ALREADY_VOTED);
        table::add(&mut state.votes, vote, true);
        issue.votes = issue.votes + 1;
        event::emit(IssueSupported { id: issue_id, voter: voter_addr });
    }

    public entry fun resolve_issue(admin: &signer, issue_id: u64) acquires State, UserProfile {
        let reporter = review(admin, issue_id, STATUS_RESOLVED);
        let profile = borrow_global_mut<UserProfile>(reporter);
        profile.resolved_issues = profile.resolved_issues + 1;
        profile.crowd_points = profile.crowd_points + POINTS_PER_FIX;
        event::emit(IssueReviewed { id: issue_id, reporter, status: STATUS_RESOLVED, points_awarded: POINTS_PER_FIX });
    }

    public entry fun reject_issue(admin: &signer, issue_id: u64) acquires State {
        let reporter = review(admin, issue_id, STATUS_REJECTED);
        event::emit(IssueReviewed { id: issue_id, reporter, status: STATUS_REJECTED, points_awarded: 0 });
    }

    /// Moves a pending issue to its final status and returns its reporter.
    fun review(admin: &signer, issue_id: u64, status: u8): address acquires State {
        let state = borrow_global_mut<State>(@crowdfix);
        assert!(signer::address_of(admin) == state.admin, E_NOT_AUTHORIZED);
        let issue = borrow_issue_mut(&mut state.issues, issue_id);
        assert!(issue.status == STATUS_PENDING, E_ALREADY_REVIEWED);
        issue.status = status;
        issue.reporter
    }

    fun borrow_issue_mut(issues: &mut vector<Issue>, issue_id: u64): &mut Issue {
        assert!(issue_id > 0 && issue_id <= vector::length(issues), E_ISSUE_NOT_FOUND);
        vector::borrow_mut(issues, issue_id - 1)
    }

    fun check_text(value: &String, max: u64) {
        let length = string::length(value);
        assert!(length > 0, E_EMPTY_FIELD);
        assert!(length <= max, E_FIELD_TOO_LONG);
    }

    #[view]
    public fun get_all_issues(): vector<Issue> acquires State {
        borrow_global<State>(@crowdfix).issues
    }

    #[view]
    public fun get_issue(issue_id: u64): Issue acquires State {
        let issues = &borrow_global<State>(@crowdfix).issues;
        assert!(issue_id > 0 && issue_id <= vector::length(issues), E_ISSUE_NOT_FOUND);
        *vector::borrow(issues, issue_id - 1)
    }

    #[view]
    public fun get_admin(): address acquires State {
        borrow_global<State>(@crowdfix).admin
    }

    #[view]
    /// Returns (total issues, resolved issues, points, streak).
    public fun get_user_profile(user: address): (u64, u64, u64, u64) acquires UserProfile {
        if (!exists<UserProfile>(user)) {
            return (0, 0, 0, 0)
        };
        let profile = borrow_global<UserProfile>(user);
        (profile.total_issues, profile.resolved_issues, profile.crowd_points, profile.current_streak)
    }

    #[test_only]
    const START: u64 = 1700000000;

    #[test_only]
    fun setup(framework: &signer, admin: &signer) {
        timestamp::set_time_has_started_for_testing(framework);
        timestamp::update_global_time_for_test_secs(START);
        init_module(admin);
    }

    #[test_only]
    fun report(user: &signer) acquires State, UserProfile {
        report_issue(
            user,
            string::utf8(b"Pothole"),
            string::utf8(b"Deep hole near the crossing"),
            string::utf8(b"12.97, 77.59"),
            string::utf8(b"")
        );
    }

    #[test(framework = @aptos_framework, admin = @crowdfix, user = @0x123)]
    fun resolving_rewards_the_reporter(framework: &signer, admin: &signer, user: &signer) acquires State, UserProfile {
        setup(framework, admin);
        report(user);
        resolve_issue(admin, 1);
        assert!(get_issue(1).status == STATUS_RESOLVED, 0);
        let (total, resolved, points, streak) = get_user_profile(@0x123);
        assert!(total == 1 && resolved == 1 && points == POINTS_PER_FIX && streak == 1, 1);
    }

    #[test(framework = @aptos_framework, admin = @crowdfix, user = @0x123)]
    #[expected_failure(abort_code = E_ALREADY_REVIEWED, location = Self)]
    fun an_issue_is_rewarded_only_once(framework: &signer, admin: &signer, user: &signer) acquires State, UserProfile {
        setup(framework, admin);
        report(user);
        resolve_issue(admin, 1);
        resolve_issue(admin, 1);
    }

    #[test(framework = @aptos_framework, admin = @crowdfix, user = @0x123)]
    fun rejecting_gives_no_points(framework: &signer, admin: &signer, user: &signer) acquires State, UserProfile {
        setup(framework, admin);
        report(user);
        reject_issue(admin, 1);
        assert!(get_issue(1).status == STATUS_REJECTED, 0);
        let (_, resolved, points, _) = get_user_profile(@0x123);
        assert!(resolved == 0 && points == 0, 1);
    }

    #[test(framework = @aptos_framework, admin = @crowdfix, user = @0x123)]
    #[expected_failure(abort_code = E_NOT_AUTHORIZED, location = Self)]
    fun only_the_admin_can_review(framework: &signer, admin: &signer, user: &signer) acquires State, UserProfile {
        setup(framework, admin);
        report(user);
        resolve_issue(user, 1);
    }

    #[test(framework = @aptos_framework, admin = @crowdfix, user = @0x123)]
    #[expected_failure(abort_code = E_ALREADY_VOTED, location = Self)]
    fun an_account_votes_once(framework: &signer, admin: &signer, user: &signer) acquires State, UserProfile {
        setup(framework, admin);
        report(user);
        vote_issue(user, 1);
        assert!(get_issue(1).votes == 1, 0);
        vote_issue(user, 1);
    }

    #[test(framework = @aptos_framework, admin = @crowdfix, user = @0x123)]
    #[expected_failure(abort_code = E_ISSUE_NOT_FOUND, location = Self)]
    fun voting_needs_a_real_issue(framework: &signer, admin: &signer, user: &signer) acquires State {
        setup(framework, admin);
        vote_issue(user, 1);
    }

    #[test(framework = @aptos_framework, admin = @crowdfix, user = @0x123)]
    fun streak_counts_consecutive_days(framework: &signer, admin: &signer, user: &signer) acquires State, UserProfile {
        setup(framework, admin);
        report(user);
        report(user);
        let (_, _, _, streak) = get_user_profile(@0x123);
        assert!(streak == 1, 0);
        timestamp::update_global_time_for_test_secs(START + SECONDS_PER_DAY);
        report(user);
        let (_, _, _, streak) = get_user_profile(@0x123);
        assert!(streak == 2, 1);
        timestamp::update_global_time_for_test_secs(START + 4 * SECONDS_PER_DAY);
        report(user);
        let (_, _, _, streak) = get_user_profile(@0x123);
        assert!(streak == 1, 2);
    }
}
