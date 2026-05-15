use std::sync::Mutex;

use crate::models::SessionSnapshot;

#[derive(Default)]
pub struct RuntimeState {
    pub last_session_id: Option<String>,
    pub last_snapshot: Option<SessionSnapshot>,
}

#[derive(Default)]
pub struct SharedState(pub Mutex<RuntimeState>);