import XCTest

final class BalanceFetchFailureTests: XCTestCase {
    private let rateLimited = NSError(
        domain: "RPC",
        code: 429,
        userInfo: [NSLocalizedDescriptionKey: "HTTP request failed. Status: 429"]
    )

    func testAutomaticFetchFailureDoesNotPresentAnAlert() {
        XCTAssertNil(BalanceFetchFailure.alert(for: .automatic, error: rateLimited))
    }

    func testUserInitiatedFetchFailureStillReportsTheError() throws {
        let alert = try XCTUnwrap(BalanceFetchFailure.alert(for: .userInitiated, error: rateLimited))

        XCTAssertEqual(alert.title, "Error")
        XCTAssertEqual(alert.message, "Failed to fetch balance: HTTP request failed. Status: 429")
    }
}
