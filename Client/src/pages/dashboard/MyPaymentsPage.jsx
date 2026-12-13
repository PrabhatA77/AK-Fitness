import PaymentWorkspace from "../../components/payments/PaymentWorkspace";

import useAuthStore from "../../store/useAuthStore";

const MyPaymentsPage = () => {
  const user = useAuthStore((state) => state.user);

  if (!user || user.role !== "member") {
    return null;
  }

  return (
    <PaymentWorkspace
      key={user.id}
      userId={user.id}
      personal
    />
  );
};

export default MyPaymentsPage;