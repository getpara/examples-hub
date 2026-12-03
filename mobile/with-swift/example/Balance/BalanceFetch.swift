import Foundation

/// What started a balance fetch.
enum BalanceFetchTrigger {
    /// The view fetched on its own: when it appeared, or to refresh after a transaction.
    case automatic
    /// The user tapped the refresh button.
    case userInitiated
}

enum BalanceFetchFailure {
    /// The alert to present for a failed balance fetch, or nil when the failure is only shown inline.
    ///
    /// A fetch the user did not ask for must not present a modal alert: the RPC can be
    /// rate limited (HTTP 429), and the alert would cover the signing controls, which do not use the RPC.
    static func alert(for trigger: BalanceFetchTrigger, error: Error) -> (title: String, message: String)? {
        switch trigger {
        case .automatic:
            return nil
        case .userInitiated:
            return ("Error", "Failed to fetch balance: \(error.localizedDescription)")
        }
    }
}
